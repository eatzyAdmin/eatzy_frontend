import { http } from "./http";
import { IBackendRes, ResUploadFileDTO } from "../../types";

/** Sent as they are when small. A JPEG is always drawn again: it can hold the place where it was taken, and pictures are public. */
const KEPT = ["image/png", "image/webp"];
const LONGEST_SIDE = 1600;
const SMALL_ENOUGH = 1_000_000;

/** Phone photos are 3 to 12 MB and iPhones send HEIC: make one a normal JPEG before it leaves the browser. */
async function preparePicture(file: File): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Không đọc được ảnh này. Hãy chọn ảnh JPEG, PNG hoặc WebP.");
  }
  try {
    const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= SMALL_ENOUGH && KEPT.includes(file.type)) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.fillStyle = "#fff"; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob ? new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } finally {
    bitmap.close();
  }
}

export const fileApi = {
  uploadFile: async (file: File, folder: string = "general") => {
    const formData = new FormData();
    formData.append("file", await preparePicture(file));
    formData.append("folder", folder);

    return http.post<IBackendRes<ResUploadFileDTO>>("/api/v1/files", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }) as unknown as Promise<IBackendRes<ResUploadFileDTO>>;
  },
};

/** Sends one picture and gives back its address. */
export async function uploadPicture(file: File, folder: string): Promise<string> {
  const address = (await fileApi.uploadFile(file, folder)).data?.fileName;
  if (!address) throw new Error("Máy chủ không trả về địa chỉ ảnh.");
  return address;
}

/** The sentence to show for a failed call: the backend's own message when there is one. */
export function apiMessage(error: unknown, fallback = "Không thể xử lý yêu cầu. Vui lòng thử lại."): string {
  const value = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message
    ?? (error as { message?: unknown })?.message;
  return typeof value === "string" && value.trim() ? value.trim().slice(0, 500) : fallback;
}
