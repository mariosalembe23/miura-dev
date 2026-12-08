import type { ExportRequest } from "./schema";

/** Pede o .xlsx ao servidor e descarrega-o. */
export async function downloadXlsx(req: ExportRequest): Promise<void> {
  const res = await fetch("/api/exportar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
  if (!res.ok) throw new Error("Falha na exportação");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = req.fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
