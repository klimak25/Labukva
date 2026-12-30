import hero from "../assets/hero.jpg";
import workshop from "../assets/workshop.jpg";
import neon from "../assets/neon.jpg";
import lightbox from "../assets/lightbox.jpg";

export interface MediaItem {
  id: string;
  label: string;
  src: string;
}

/** Встроенная библиотека изображений проекта (доступна без загрузки файлов) */
export const mediaLibrary: MediaItem[] = [
  { id: "hero", label: "Фасадная вывеска", src: hero },
  { id: "lightbox", label: "Световые короба", src: lightbox },
  { id: "neon", label: "Неоновая реклама", src: neon },
  { id: "workshop", label: "Производственный цех", src: workshop },
];

export const mediaById = Object.fromEntries(mediaLibrary.map((m) => [m.id, m.src])) as Record<string, string>;

export const MAX_UPLOAD_BYTES = 1.5 * 1024 * 1024;

/** Читает файл как data URL. Большие файлы отклоняются — они не влезут в localStorage. */
export function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Можно загрузить только изображение"));
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      reject(new Error(`Файл больше ${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} МБ. Укажите ссылку на изображение вместо загрузки.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Не удалось прочитать файл"));
    reader.readAsDataURL(file);
  });
}

export function isDataUrl(src?: string): boolean {
  return typeof src === "string" && src.startsWith("data:");
}
