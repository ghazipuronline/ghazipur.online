"use client";

/** Optimize still photos before transferring them over the network. */
export async function shrink(file: File): Promise<File> {
  if (file.type !== "image/jpeg" && file.type !== "image/png") return file;
  let bitmap: ImageBitmap | undefined;
  try {
    if (file.type === "image/png") {
      const header = await file.slice(0, 65536).text();
      if (header.includes("acTL")) return file;
    }
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.84));
    if (!blob || blob.type !== "image/webp" || (scale === 1 && blob.size >= file.size)) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: blob.type });
  } catch {
    return file;
  } finally {
    bitmap?.close();
  }
}

export function uploadWithProgress(file: File, onProgress: (p: number) => void): Promise<{ id: string; url: string; type: "image" | "video" }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/media/upload");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => { try { const d = JSON.parse(xhr.responseText); xhr.status < 300 ? resolve(d) : reject(new Error(d.error || "Upload failed")); } catch { reject(new Error("Upload failed")); } };
    xhr.onerror = () => reject(new Error("Network error"));
    const fd = new FormData(); fd.append("file", file); xhr.send(fd);
  });
}

