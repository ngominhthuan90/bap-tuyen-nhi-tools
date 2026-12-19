import * as mammoth from "mammoth";
import * as XLSX from "xlsx";
import { assertFile, baseName } from "./file-utils";

type OfficeDocument =
  | { kind: "text"; text: string }
  | { kind: "sheets"; sheets: { name: string; rows: unknown[][] }[] };

async function getOfficeDocument(file: File): Promise<OfficeDocument> {
  assertFile(file, [".docx", ".xlsx", ".xls"]);
  if (file.name.toLowerCase().endsWith(".docx")) {
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return { kind: "text", text: result.value };
  }
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  return {
    kind: "sheets",
    sheets: workbook.SheetNames.map((name) => ({
      name,
      rows: XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[name], {
        header: 1,
        blankrows: false,
        raw: false,
      }),
    })),
  };
}

export async function convertOfficeToPdf(file: File) {
  const parsed = await getOfficeDocument(file);
  const escapeHtml = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!);
  const content = parsed.kind === "text"
    ? parsed.text.split(/\r?\n/).map((line) => `<p>${escapeHtml(line) || "&nbsp;"}</p>`).join("")
    : parsed.sheets.map(({ name, rows }) => {
      const table = rows.map((row, index) => {
        const cells = row.map((cell) => `<${index === 0 ? "th" : "td"}>${escapeHtml(cell)}</${index === 0 ? "th" : "td"}>`).join("");
        return `<tr>${cells}</tr>`;
      }).join("");
      return `<section><h2>${escapeHtml(name)}</h2><table>${table}</table></section>`;
    }).join("");
  const hasContent = parsed.kind === "text"
    ? Boolean(parsed.text.trim())
    : parsed.sheets.some(({ rows }) => rows.length > 0);
  if (!hasContent) throw new Error("Tài liệu không có nội dung để chuyển đổi.");
  const frame = window.document.createElement("iframe");
  frame.title = "Bản xem trước để in hoặc lưu thành PDF";
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  const printHtml = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${escapeHtml(baseName(file.name))}</title><style>
    @page{size:A4;margin:18mm}*{box-sizing:border-box}body{font:11pt/1.6 Arial,"Segoe UI",sans-serif;color:#202720}
    h1{font-size:18pt;margin:0 0 18pt}h2{font-size:14pt;margin:20pt 0 8pt;break-after:avoid}
    p{margin:0 0 8pt;white-space:pre-wrap;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse;font-size:9pt}
    th,td{border:1px solid #cfd8d0;padding:5pt;text-align:left;vertical-align:top;overflow-wrap:anywhere}
    th{background:#edf4ee;font-weight:700}tr{break-inside:avoid}
    @media screen{body{max-width:780px;margin:32px auto;padding:32px;background:#fff;box-shadow:0 2px 20px #0001}}
  </style></head><body><h1>${escapeHtml(baseName(file.name))}</h1>${content}<script>window.onload=()=>{window.focus();window.print()};window.onafterprint=()=>parent.postMessage("bap-print-finished","*");</script></body></html>`;
  const removeFrame = () => frame.remove();
  window.addEventListener("message", function onFinished(event) {
    if (event.source !== frame.contentWindow || event.data !== "bap-print-finished") return;
    window.removeEventListener("message", onFinished);
    removeFrame();
  });
  window.document.body.append(frame);
  frame.srcdoc = printHtml;
}
