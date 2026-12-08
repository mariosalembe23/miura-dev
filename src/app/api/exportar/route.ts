import { exportSchema } from "@/lib/export/schema";
import { buildWorkbook } from "@/lib/export/xlsx";

/**
 * Gera um mapa em .xlsx.
 * DEMONSTRAÇÃO: as linhas vêm do cliente. Com o Supabase, o servidor lê os lançamentos
 * aprovados da empresa (com RLS) a partir dos filtros, em vez de receber as linhas.
 */
export async function POST(request: Request) {
  const parsed = exportSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Pedido de exportação inválido." }, { status: 400 });
  }
  const buffer = await buildWorkbook(parsed.data);
  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${parsed.data.fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
