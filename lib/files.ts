// Darsga qo‘shiladigan fayllar: ruxsat etilgan turlar va hajm. Server ham, ekran ham shundan foydalanadi.
export const MAX_FILE = 50 * 1024 * 1024; // Supabase bepul tarifidagi chegara, "materials" bucket’ida ham shu
export const MAX_FILES = 20;

const OFFICE = "application/vnd.openxmlformats-officedocument";
const TYPES: Record<string, string> = {
  pdf: "application/pdf", txt: "text/plain; charset=utf-8", rtf: "application/rtf", epub: "application/epub+zip", zip: "application/zip",
  doc: "application/msword", docx: `${OFFICE}.wordprocessingml.document`,
  xls: "application/vnd.ms-excel", xlsx: `${OFFICE}.spreadsheetml.sheet`,
  ppt: "application/vnd.ms-powerpoint", pptx: `${OFFICE}.presentationml.presentation`,
  odt: "application/vnd.oasis.opendocument.text",
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", ogg: "audio/ogg",
};

export const extension = (name: string) => name.match(/\.(\w+)$/)?.[1].toLowerCase() ?? "";
export const fileType = (name: string): string | undefined => (Object.hasOwn(TYPES, extension(name)) ? TYPES[extension(name)] : undefined);

/** Fayl yaramasa, sababini o‘zbekcha qaytaradi. */
export function fileProblem(name: string, size: number) {
  if (/^(mp4|mov|webm|avi|mkv|3gp)$/.test(extension(name))) return "Video uchun YouTube havolasidan foydalaning.";
  if (!fileType(name)) return "Bu turdagi fayl qo‘shilmaydi. PDF, Word, Excel, PowerPoint, rasm, audio yoki ZIP tanlang.";
  if (size > MAX_FILE) return "Fayl juda katta (ko‘pi bilan 50 MB).";
  if (!size) return "Fayl bo‘sh.";
  return null;
}

export const sizeText = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
