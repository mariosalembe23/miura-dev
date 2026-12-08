"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Image01Icon, Pdf01Icon, ZoomInAreaIcon, ZoomOutAreaIcon } from "@hugeicons/core-free-icons";
import type { Empresa } from "@/features/empresas/data";
import type { Doc, ExtractedField, FieldKey } from "@/features/dados/types";
import { CONFIDENCE_LOW } from "@/features/dados/derive";
import { cn } from "@/lib/utils";

const TITLE: Record<string, string> = {
  FT: "Factura",
  FR: "Factura-recibo",
  RC: "Recibo",
  NC: "Nota de crédito",
  ND: "Nota de débito",
  PROFORMA: "Factura proforma",
};

/**
 * Representação do documento original (DEMONSTRAÇÃO).
 * Na versão real mostra a imagem/PDF do Storage e desenha as zonas a partir das
 * coordenadas devolvidas pela extracção. Aqui o papel é desenhado com os valores lidos.
 */
/** Zona do documento ligada a um campo extraído. */
function Zone({
  k,
  field,
  active,
  onPick,
  className,
  children,
}: {
  k: FieldKey;
  field: ExtractedField;
  active: boolean;
  onPick: (k: FieldKey) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const uncertain = field.confidence < CONFIDENCE_LOW && field.ai !== null;
  return (
    <button
      type="button"
      onClick={() => onPick(k)}
      className={cn(
        "-mx-1 cursor-pointer rounded-[3px] px-1 text-left transition-[background-color,box-shadow] duration-200",
        active
          ? "bg-brand-100/80 shadow-[0_0_0_2px_var(--color-brand-500)]"
          : uncertain
            ? "bg-amber-100/70 shadow-[0_0_0_1px_var(--color-amber-400)]"
            : "hover:bg-brand-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function InvoicePreview({
  doc,
  empresa,
  active,
  onPick,
}: {
  doc: Doc;
  empresa: Empresa;
  active: FieldKey | null;
  onPick: (k: FieldKey) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const f = doc.fields;
  const scanned = /\.(jpe?g|png)$/i.test(doc.fileName);

  const z = (k: FieldKey, children: React.ReactNode, className?: string) => (
    <Zone k={k} field={f[k]} active={active === k} onPick={onPick} className={className}>
      {children}
    </Zone>
  );

  const party = (
    <>
      {z("issuerName", <>{f.issuerName.ai ?? "—"}</>, "block font-semibold")}
      <span className="block">
        NIF:{" "}
        {f.issuerNif.ai ? (
          z("issuerNif", <>{f.issuerNif.ai}</>)
        ) : (
          <button type="button" onClick={() => onPick("issuerNif")} className={cn("inline-block w-24 cursor-pointer rounded-[3px] border-b border-dashed border-red-300 align-baseline", active === "issuerNif" && "shadow-[0_0_0_2px_var(--color-brand-500)]")}>
            &nbsp;
          </button>
        )}
      </span>
    </>
  );
  const self = (
    <>
      <span className="block font-semibold">{empresa.name}</span>
      <span className="block">NIF: {empresa.nif}</span>
      <span className="block text-neutral-500">{empresa.address}</span>
    </>
  );
  const docType = (f.docType.ai ?? "").toUpperCase();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2">
        <span className="flex min-w-0 items-center gap-2 text-[13px] text-neutral-600">
          <HugeiconsIcon icon={scanned ? Image01Icon : Pdf01Icon} size={16} className="shrink-0 text-neutral-500" />
          <span className="truncate">{doc.fileName}</span>
          {doc.pages > 1 && <span className="shrink-0 text-neutral-400 tabular-nums">· pág. {doc.page} de {doc.pages}</span>}
        </span>
        <span className="flex shrink-0 items-center gap-0.5">
          <button type="button" aria-label="Reduzir" onClick={() => setZoom((z) => Math.max(0.8, z - 0.1))} className="grid size-7 cursor-pointer place-items-center rounded-[6px] text-neutral-500 hover:bg-neutral-100 hover:text-night">
            <HugeiconsIcon icon={ZoomOutAreaIcon} size={16} />
          </button>
          <span className="w-10 text-center text-[12px] text-neutral-500 tabular-nums">{Math.round(zoom * 100)}%</span>
          <button type="button" aria-label="Ampliar" onClick={() => setZoom((z) => Math.min(1.4, z + 0.1))} className="grid size-7 cursor-pointer place-items-center rounded-[6px] text-neutral-500 hover:bg-neutral-100 hover:text-night">
            <HugeiconsIcon icon={ZoomInAreaIcon} size={16} />
          </button>
        </span>
      </div>

      <div className="flex-1 overflow-auto bg-neutral-100 p-4 sm:p-6">
        <article
          key={doc.id}
          style={{ zoom }}
          className={cn(
            "mx-auto max-w-[520px] animate-in bg-surface p-7 font-serif text-[12.5px] leading-relaxed text-neutral-800 shadow-[0_1px_3px_rgba(0,0,0,0.08),0_8px_24px_-12px_rgba(0,0,0,0.12)] duration-300 fade-in slide-in-from-bottom-1",
            scanned && "-rotate-[0.6deg] bg-[#fbfaf6] contrast-[0.96] dark:bg-neutral-50",
          )}
        >
          <header className="flex items-start justify-between gap-6">
            <div className="min-w-0 space-y-0.5">{doc.kind === "compras" ? party : self}</div>
            <div className="shrink-0 text-right">
              {z("docType", <>{TITLE[docType] ?? f.docType.ai ?? "Documento"}</>, "block text-[15px] font-bold tracking-wide uppercase")}
              {z("number", <>{f.number.ai ?? "—"}</>, "block")}
              <span className="block">
                Data: {z("date", <>{f.date.ai ?? "—"}</>)}
              </span>
            </div>
          </header>

          <div className="mt-6 rounded-[2px] border border-neutral-300 px-3 py-2">
            <span className="block text-[11px] text-neutral-500 uppercase">Exmo(s). Sr(s).</span>
            {doc.kind === "compras" ? self : party}
          </div>

          <table className="mt-6 w-full border-collapse text-[12px]">
            <thead>
              <tr className="border-y border-neutral-400 text-left">
                <th className="py-1.5 font-semibold">Descrição</th>
                <th className="w-10 py-1.5 text-right font-semibold">Qtd.</th>
                <th className="w-28 py-1.5 text-right font-semibold">Valor</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-neutral-200 align-top">
                <td className="py-2 pr-3">
                  {z("description", <>{f.description.ai ?? "—"}</>)}
                </td>
                <td className="py-2 text-right">1</td>
                <td className="py-2 text-right tabular-nums">{f.base.ai ?? "—"}</td>
              </tr>
            </tbody>
          </table>

          <dl className="mt-5 ml-auto w-60 space-y-1 tabular-nums">
            <div className="flex justify-between gap-4">
              <dt>Total ilíquido</dt>
              <dd>
                {z("base", <>{f.base.ai ?? "—"}</>)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>
                IVA {z("rate", <>{f.rate.ai ?? "—"}</>)}
              </dt>
              <dd>
                {z("vat", <>{f.vat.ai ?? "—"}</>)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-neutral-400 pt-1 text-[14px] font-bold">
              <dt>
                Total {z("currency", <>{f.currency.ai ?? ""}</>)}
              </dt>
              <dd>
                {z("total", <>{f.total.ai ?? "—"}</>)}
              </dd>
            </div>
          </dl>

          <footer className="mt-10 border-t border-neutral-200 pt-2 text-[10.5px] text-neutral-400">
            Documento processado por computador · Os bens/serviços foram colocados à disposição na data do documento.
          </footer>
        </article>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-neutral-200 px-3 py-2 text-[12px] text-neutral-500">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[2px] bg-brand-100 ring-2 ring-brand-500" /> Campo seleccionado
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[2px] bg-amber-100 ring-1 ring-amber-400" /> Leitura incerta
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0 w-3 border-b border-dashed border-red-300" /> Em falta
        </span>
      </div>
    </div>
  );
}
