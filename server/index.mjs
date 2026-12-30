/**
 * Сервер сайта LaBukva: раздаёт собранный index.html и хранит общий контент.
 *
 * Запуск:
 *   npm run build        # собрать dist/index.html
 *   ADMIN_PASSWORD=... npm start
 *
 * Переменные окружения:
 *   PORT             порт (по умолчанию 8787)
 *   HOST             интерфейс (по умолчанию 0.0.0.0)
 *   ADMIN_PASSWORD   пароль администратора; если не задан — генерируется
 *                    и сохраняется в server/data/.admin-password
 *   SESSION_SECRET   ключ подписи токенов; если не задан — генерируется
 *                    (после перезапуска админам нужно войти заново)
 *
 * API:
 *   POST /api/login    { password }        → { token }
 *   GET  /api/content                      → документ контента (или 204)
 *   PUT  /api/content  Authorization: Bearer <token>  { rev, doc } → { rev }
 *   GET  /api/health                       → { ok: true }
 */

import http from "node:http";
import crypto from "node:crypto";
import zlib from "node:zlib";
import path from "node:path";
import { promises as fs } from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST_INDEX = path.join(ROOT, "dist", "index.html");
const DATA_DIR = path.join(__dirname, "data");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const PASSWORD_FILE = path.join(DATA_DIR, ".admin-password");

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "0.0.0.0";
const MAX_BODY_BYTES = 5 * 1024 * 1024;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const BACKUPS_TO_KEEP = 5;

const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
let PASSWORD = String(process.env.ADMIN_PASSWORD || "");

/* ---------------------------------------------------------------- пароль */

async function ensurePassword() {
  if (PASSWORD) return;
  try {
    const saved = (await fs.readFile(PASSWORD_FILE, "utf8")).trim();
    if (saved) {
      PASSWORD = saved;
      return;
    }
  } catch {
    /* файла ещё нет */
  }
  PASSWORD = crypto.randomBytes(9).toString("base64url");
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(PASSWORD_FILE, `${PASSWORD}\n`, { mode: 0o600 });
}

/* ----------------------------------------------------------------- токен */

function sign(payload) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

function issueToken() {
  const expires = String(Date.now() + TOKEN_TTL_MS);
  return `${expires}.${sign(expires)}`;
}

function verifyToken(token) {
  if (!token) return false;
  const [expires, signature] = String(token).split(".");
  if (!expires || !signature) return false;
  const expected = sign(expires);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  if (!crypto.timingSafeEqual(a, b)) return false;
  return Number(expires) > Date.now();
}

function passwordMatches(input) {
  const a = Buffer.from(String(input ?? ""));
  const b = Buffer.from(PASSWORD);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/* --------------------------------------------------------------- контент */

async function readContent() {
  try {
    const raw = await fs.readFile(CONTENT_FILE, "utf8");
    const doc = JSON.parse(raw);
    return { rev: Number(doc?.rev) || 0, doc };
  } catch (error) {
    if (error.code === "ENOENT") return { rev: 0, doc: null };
    throw error;
  }
}

async function rotateBackups() {
  try {
    const entries = (await fs.readdir(BACKUP_DIR)).filter((f) => f.endsWith(".json")).sort();
    while (entries.length > BACKUPS_TO_KEEP) {
      const oldest = entries.shift();
      await fs.unlink(path.join(BACKUP_DIR, oldest));
    }
  } catch {
    /* бэкапов ещё нет */
  }
}

async function writeContent(doc) {
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  try {
    const previous = await fs.readFile(CONTENT_FILE, "utf8");
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    await fs.writeFile(path.join(BACKUP_DIR, `${stamp}.json`), previous);
    await rotateBackups();
  } catch {
    /* первая запись — бэкапить нечего */
  }
  const tmp = `${CONTENT_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(doc, null, 2));
  await fs.rename(tmp, CONTENT_FILE);
}

/* ------------------------------------------------------------- утилиты  */

function sendJson(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    ...headers,
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("Слишком большой запрос"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function bearer(req) {
  return String(req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
}

/* ----------------------------------------------------------- статика     */

let htmlCache = { mtimeMs: 0, gzip: null, plain: null };

async function renderIndex() {
  const stat = await fs.stat(DIST_INDEX);
  if (htmlCache.mtimeMs !== stat.mtimeMs) {
    const plain = await fs.readFile(DIST_INDEX);
    htmlCache = { mtimeMs: stat.mtimeMs, plain, gzip: zlib.gzipSync(plain, { level: 9 }) };
  }
  return htmlCache;
}

async function serveIndex(req, res) {
  let asset;
  try {
    asset = await renderIndex();
  } catch {
    res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Сайт ещё не собран. Выполните: npm run build");
    return;
  }
  const wantsGzip = String(req.headers["accept-encoding"] || "").includes("gzip");
  const body = wantsGzip ? asset.gzip : asset.plain;
  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": body.length,
    "Cache-Control": "no-cache",
    ...(wantsGzip ? { "Content-Encoding": "gzip" } : {}),
  });
  res.end(req.method === "HEAD" ? undefined : body);
}

/* -------------------------------------------------------------- роутер   */

async function handleApi(req, res, pathname) {
  if (pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === "/api/login" && req.method === "POST") {
    let payload;
    try {
      payload = JSON.parse((await readBody(req)) || "{}");
    } catch {
      return sendJson(res, 400, { error: "Некорректный запрос" });
    }
    if (!passwordMatches(payload.password)) {
      return sendJson(res, 401, { error: "Неверный пароль" });
    }
    return sendJson(res, 200, { token: issueToken() });
  }

  if (pathname === "/api/content" && req.method === "GET") {
    const { rev, doc } = await readContent();
    if (!doc) {
      res.writeHead(204, { "Cache-Control": "no-cache" });
      return res.end();
    }
    const etag = `W/"rev-${rev}"`;
    if (req.headers["if-none-match"] === etag) {
      res.writeHead(304, { ETag: etag, "Cache-Control": "no-cache" });
      return res.end();
    }
    return sendJson(res, 200, { ...doc, rev }, { ETag: etag, "Cache-Control": "no-cache" });
  }

  if (pathname === "/api/content" && req.method === "PUT") {
    if (!verifyToken(bearer(req))) {
      return sendJson(res, 401, { error: "Требуется вход администратора" });
    }

    let payload;
    try {
      payload = JSON.parse((await readBody(req)) || "{}");
    } catch {
      return sendJson(res, 400, { error: "Некорректный JSON" });
    }

    const incoming = payload?.doc;
    if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
      return sendJson(res, 400, { error: "Не передан документ контента" });
    }

    const { rev: currentRev, doc: currentDoc } = await readContent();
    const baseRev = Number(payload?.rev ?? 0);
    if (currentRev !== baseRev) {
      return sendJson(res, 409, {
        error: "Контент уже изменён другим администратором",
        rev: currentRev,
        doc: currentDoc,
      });
    }

    const next = {
      version: Number(incoming.version) || 1,
      updatedAt: typeof incoming.updatedAt === "string" ? incoming.updatedAt : new Date().toISOString(),
      pages: incoming.pages && typeof incoming.pages === "object" ? incoming.pages : {},
      site: incoming.site && typeof incoming.site === "object" ? incoming.site : {},
      rev: currentRev + 1,
    };

    await writeContent(next);
    return sendJson(res, 200, { rev: next.rev, updatedAt: next.updatedAt });
  }

  return sendJson(res, 404, { error: "Метод API не найден" });
}

const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;

  try {
    if (pathname.startsWith("/api/")) {
      await handleApi(req, res, pathname);
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" });
      res.end();
      return;
    }

    await serveIndex(req, res);
  } catch (error) {
    console.error("Ошибка обработки запроса:", error);
    if (!res.headersSent) {
      sendJson(res, error.status || 500, { error: error.status ? error.message : "Внутренняя ошибка сервера" });
    } else res.end();
  }
});

await ensurePassword();
server.listen(PORT, HOST, () => {
  console.log(`LaBukva: сервер слушает http://localhost:${PORT}`);
  console.log(`Контент: ${CONTENT_FILE}`);
  if (!process.env.ADMIN_PASSWORD) {
    console.log(`Пароль администратора: ${PASSWORD}`);
    console.log(`(сохранён в ${PASSWORD_FILE}, измените переменной ADMIN_PASSWORD)`);
  }
});
