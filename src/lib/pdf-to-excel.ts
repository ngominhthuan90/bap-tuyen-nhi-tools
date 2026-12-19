import * as XLSX from "xlsx";
import { baseName, saveBlob } from "./file-utils";
import { extractPdfPages } from "./pdf-extract";

export async function convertPdfToExcel(file: File) {
  const pages = await extractPdfPages(file);
  const rows = pages.flatMap((page, index) =>
    page.split(/\n+/).filter(Boolean).map((line) => [index + 1, line]),
  );
  const sheet = XLSX.utils.aoa_to_sheet([["Trang", "Văn bản trích xuất"], ...rows]);
  sheet["!cols"] = [{ wch: 10 }, { wch: 100 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Nội dung PDF");
  const output = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  saveBlob(new Blob([output], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `${baseName(file.name)}.xlsx`);
}
