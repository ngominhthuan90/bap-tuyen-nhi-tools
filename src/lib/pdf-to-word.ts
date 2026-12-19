import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { baseName, saveBlob } from "./file-utils";
import { extractPdfPages } from "./pdf-extract";

export async function convertPdfToWord(file: File) {
  const pages = await extractPdfPages(file);
  const children = pages.flatMap((page, index) => [
    new Paragraph({ text: `Trang ${index + 1}`, heading: HeadingLevel.HEADING_2 }),
    ...page.split(/\n+/).filter(Boolean).map(
      (line) => new Paragraph({ children: [new TextRun(line)] }),
    ),
  ]);
  const doc = new Document({ sections: [{ children }] });
  saveBlob(await Packer.toBlob(doc), `${baseName(file.name)}.docx`);
}
