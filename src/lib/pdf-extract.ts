import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { assertFile } from "./file-utils";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export async function extractPdfPages(file: File) {
  assertFile(file, [".pdf"]);
  let document: pdfjs.PDFDocumentProxy;
  try {
    document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  } catch (reason) {
    if (reason instanceof Error && reason.name === "PasswordException") {
      throw new Error("PDF được bảo vệ bằng mật khẩu; hãy mở khóa tệp trước khi chuyển đổi.");
    }
    throw reason;
  }
  const pages: string[] = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentY: number | undefined;
    let currentLine = "";
    for (const item of content.items) {
      if (!("str" in item)) continue;
      const y = item.transform[5];
      if (currentY !== undefined && Math.abs(y - currentY) > 3) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = "";
      }
      currentLine += `${currentLine ? " " : ""}${item.str}`;
      currentY = y;
    }
    if (currentLine.trim()) lines.push(currentLine.trim());
    pages.push(lines.join("\n"));
  }
  if (!pages.some((page) => page.trim())) {
    throw new Error("Không tìm thấy văn bản có thể trích xuất. Tệp có thể là bản quét; cần OCR riêng.");
  }
  return pages;
}
