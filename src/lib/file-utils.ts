export const MAX_FILE_SIZE = 60 * 1024 * 1024;

export function assertFile(file: File, accepted: string[]) {
  if (!accepted.some((extension) => file.name.toLowerCase().endsWith(extension))) {
    throw new Error(`Định dạng chưa được hỗ trợ. Hãy chọn ${accepted.join(", ")}.`);
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Tệp vượt quá giới hạn 60 MB để xử lý ổn định trên trình duyệt.");
  }
}

export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function baseName(fileName: string) {
  return fileName.replace(/\.[^.]+$/, "") || "tai-lieu";
}
