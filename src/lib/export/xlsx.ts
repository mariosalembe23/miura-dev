import "server-only";
import ExcelJS from "exceljs";
import type { ExportRequest } from "./schema";

const INDIGO = "FF4F46E5";

/** Gera o .xlsx: título, metadados (empresa, período, filtros), cabeçalho fixo e totais. */
export async function buildWorkbook(req: ExportRequest): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "MIURA";
  wb.created = new Date();

  for (const sheet of req.sheets) {
    const ws = wb.addWorksheet(sheet.name);
    ws.columns = sheet.columns.map((c) => ({ key: c.key, width: c.width ?? Math.max(12, c.header.length + 4) }));

    ws.addRow([sheet.title]).font = { bold: true, size: 14 };
    for (const [k, v] of sheet.meta) {
      const r = ws.addRow([k, v]);
      r.getCell(1).font = { color: { argb: "FF737373" } };
    }
    ws.addRow([]);

    const header = ws.addRow(sheet.columns.map((c) => c.header));
    header.font = { bold: true, color: { argb: "FFFFFFFF" } };
    header.alignment = { vertical: "middle", wrapText: true };
    header.height = 28;
    header.eachCell((c) => {
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: INDIGO } };
    });
    const headerRow = header.number;

    for (const row of sheet.rows) ws.addRow(sheet.columns.map((c) => row[c.key] ?? null));

    if (sheet.totals) {
      const t = ws.addRow(sheet.columns.map((c) => sheet.totals?.[c.key] ?? null));
      t.font = { bold: true };
      t.eachCell((c) => {
        c.border = { top: { style: "thin" } };
      });
    }

    sheet.columns.forEach((c, i) => {
      const col = ws.getColumn(i + 1);
      if (c.kind === "money") col.numFmt = "#,##0.00";
      if (c.kind === "int") col.numFmt = "0";
      if (c.kind === "money" || c.kind === "int") col.alignment = { horizontal: "right" };
    });

    ws.views = [{ state: "frozen", ySplit: headerRow }];
    ws.autoFilter = { from: { row: headerRow, column: 1 }, to: { row: headerRow, column: sheet.columns.length } };
  }

  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}
