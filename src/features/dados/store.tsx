"use client";

/**
 * Estado partilhado da demonstração, em memória no browser.
 * TODO(Supabase): cada acção passa a ser uma Server Action que escreve na tabela respectiva
 * e insere a linha correspondente em `historico` (só inserção).
 */
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useEmpresa } from "@/features/empresas/empresa-context";
import { SAMPLE_BATCHES } from "@/features/lotes/data";
import type { NewBatchInput } from "@/features/lotes/schema";
import type { Batch } from "@/features/lotes/types";
import { useSession } from "@/features/auth/session";
import { CURRENT_USER } from "@/features/painel/user";
import { EMPRESAS } from "@/features/empresas/data";
import { JOURNALS_DEFAULT, PGC_DEFAULT, effectiveJournalDoc, journalName } from "./plano-pgc";
import { SEED_ASSETS, SEED_BALANCETES, SEED_DOCS, SEED_HISTORY, SEED_REGIMES } from "./seed";
import { REVIEW_LABEL, accountLabel } from "./derive";
import type { Account, Asset, BalanceteState, Doc, ExportRecord, FieldKey, HistoryEntry, Journal, JournalDocument, RegimeChange, ReviewState } from "./types";
import { IVA_REGIME_LABEL, II_REGIME_LABEL } from "@/features/empresas/data";
import { suggestPeriod, type Period, type PeriodSuggestion } from "@/lib/rules/period";
import { regimeAt } from "@/lib/rules/regime";
import { FIELD_LABEL } from "./derive";
import { formatDateLong } from "@/lib/format";
import { parseKz } from "@/lib/rules/money";
import { parseDatePt } from "@/lib/rules/normalize";

type ClassificationPatch = Partial<Pick<Doc, "journal" | "journalDoc" | "mainAccount" | "vatAccount" | "partyAccount" | "justification">>;

/** Período de um envio: o confirmado, ou o sugerido pelas datas dos documentos. */
export type BatchPeriod = { period: Period | null; confirmed: boolean; suggestion: PeriodSuggestion | null };

type Store = {
  batches: Batch[];
  docs: Doc[];
  history: HistoryEntry[];
  accounts: Record<string, Account[]>;
  journals: Record<string, Journal[]>;
  assets: Asset[];
  balancetes: BalanceteState[];
  exports: ExportRecord[];
  regimes: RegimeChange[];
  highlightBatchId: string | null;

  createBatch: (input: NewBatchInput) => Batch;
  updateField: (docId: string, key: FieldKey, value: string | null) => void;
  updateClassification: (docId: string, patch: ClassificationPatch) => void;
  setReview: (docId: string, state: ReviewState) => void;
  decideAsset: (docId: string, accept: boolean, usefulLifeYears?: number, location?: string) => void;
  updateAsset: (id: string, patch: Partial<Pick<Asset, "usefulLifeYears" | "location" | "state" | "name">>) => void;
  addAccount: (empresaId: string, account: Account) => void;
  addJournal: (empresaId: string, journal: Journal) => void;
  addJournalDocument: (empresaId: string, journalCode: string, document: JournalDocument) => void;
  confirmPeriod: (batchId: string, period: Period) => void;
  addRegimeChange: (change: Omit<RegimeChange, "id" | "user" | "at">) => void;
  saveBalancete: (empresaId: string, referenceDate: string, fileName: string) => void;
  ackBalanceteIssue: (empresaId: string, referenceDate: string, key: string) => void;
  confirmBalancete: (empresaId: string, referenceDate: string) => void;
  recordExport: (r: Omit<ExportRecord, "id" | "user" | "at">) => void;
};

const StoreContext = createContext<Store | null>(null);

const nowIso = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

const perEmpresa = <T,>(items: T[]) => Object.fromEntries(EMPRESAS.map((e) => [e.id, items.map((i) => ({ ...i }))]));

const TICK_MS = 1000;

/**
 * SIMULAÇÃO do avanço da fila, só para a interface.
 * Será substituída pelo estado real do `lote` (Supabase Realtime) quando existir o worker.
 */
function advance(batches: Batch[]): { next: Batch[]; finished: Batch[] } {
  const finished: Batch[] = [];
  const next = batches.map((b) => {
    if (b.status === "em_fila") return { ...b, status: "a_processar" as const, progress: 0 };
    if (b.status !== "a_processar") return b;
    const step = Math.min(4, Math.max(1, Math.round(300 / b.documentCount)));
    const progress = Math.min(100, (b.progress ?? 0) + step);
    if (progress >= 100) {
      const done = { ...b, status: "em_revisao" as const, progress: 100 };
      finished.push(done);
      return done;
    }
    return { ...b, progress };
  });
  return { next, finished };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { current, empresas, update: updateEmpresa } = useEmpresa();
  const { user } = useSession();
  const [batches, setBatches] = useState<Batch[]>(SAMPLE_BATCHES);
  const batchesRef = useRef(batches);
  const [highlightBatchId, setHighlightBatchId] = useState<string | null>(null);
  const [docs, setDocs] = useState<Doc[]>(SEED_DOCS);
  const [history, setHistory] = useState<HistoryEntry[]>(SEED_HISTORY);
  const [accounts, setAccounts] = useState<Record<string, Account[]>>(() => perEmpresa(PGC_DEFAULT));
  const [journals, setJournals] = useState<Record<string, Journal[]>>(() => perEmpresa(JOURNALS_DEFAULT));
  const [assets, setAssets] = useState<Asset[]>(SEED_ASSETS);
  const [balancetes, setBalancetes] = useState<BalanceteState[]>(SEED_BALANCETES);
  const [regimes, setRegimes] = useState<RegimeChange[]>(SEED_REGIMES);
  const [exports, setExports] = useState<ExportRecord[]>([
    { id: "x-1", empresaId: "emp-1", map: "receitas_despesas", fileName: "receitas-despesas-2026-10.xlsx", rows: 158, filters: "Outubro 2026 · aprovados", user: CURRENT_USER.name, at: "2026-11-08T16:20:00" },
    { id: "x-2", empresaId: "emp-1", map: "meios_fixos", fileName: "meios-fixos-2026-10.xlsx", rows: 4, filters: "Exercício 2026", user: CURRENT_USER.name, at: "2026-11-08T16:24:00" },
  ]);

  useEffect(() => {
    const id = window.setInterval(() => {
      const active = batchesRef.current.some((b) => b.status === "em_fila" || b.status === "a_processar");
      if (!active) return;
      const { next, finished } = advance(batchesRef.current);
      batchesRef.current = next;
      setBatches(next);
      for (const b of finished) {
        toast.success(`Envio ${b.code} processado`, { description: `${b.documentCount} documentos prontos para revisão.` });
      }
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  /** Histórico: só inserção, nunca alteração nem remoção. */
  function log(entry: Omit<HistoryEntry, "id" | "user" | "at">) {
    setHistory((prev) => [...prev, { ...entry, id: crypto.randomUUID(), user: user.name, at: nowIso() }]);
  }

  function patchDoc(docId: string, fn: (d: Doc) => Doc) {
    setDocs((prev) => prev.map((d) => (d.id === docId ? fn(d) : d)));
  }

  const store: Store = {
    batches,
    docs,
    history,
    accounts,
    journals,
    assets,
    balancetes,
    exports,
    regimes,
    highlightBatchId,

    createBatch(input) {
      const year = nowIso().slice(0, 4);
      const next = Math.max(0, ...batchesRef.current.map((b) => Number(b.code.slice(-4)) || 0)) + 1;
      const batch: Batch = {
        id: crypto.randomUUID(),
        code: `ENV-${year}-${String(next).padStart(4, "0")}`,
        empresaId: current.id,
        kind: input.kind,
        submittedAt: nowIso().slice(0, 10),
        documentCount: input.documentCount,
        status: "em_fila",
      };
      const updated = [batch, ...batchesRef.current];
      batchesRef.current = updated;
      setBatches(updated);
      setHighlightBatchId(batch.id);
      return batch;
    },

    updateField(docId, key, value) {
      const doc = docs.find((d) => d.id === docId);
      if (!doc) return;
      const before = doc.fields[key].value;
      const normalized = value?.trim() ? value.trim() : null;
      if (before === normalized) return;
      patchDoc(docId, (d) => ({
        ...d,
        // Corrigir um documento devolve-o ao estado pendente (precisa de nova revisão).
        review: d.review === "aprovado" ? "revisto" : d.review,
        fields: { ...d.fields, [key]: { ...d.fields[key], value: normalized, origin: "manual" } },
      }));
      log({ entity: "documento", entityId: docId, field: FIELD_LABEL[key], before, after: normalized });
    },

    updateClassification(docId, patch) {
      const doc = docs.find((d) => d.id === docId);
      if (!doc) return;
      const acc = accounts[doc.empresaId] ?? [];
      const labels: Record<keyof ClassificationPatch, string> = {
        journal: "Diário",
        journalDoc: "Documento",
        mainAccount: doc.kind === "compras" ? "Conta de custo / activo" : "Conta de proveito",
        vatAccount: "Conta de IVA",
        partyAccount: doc.kind === "compras" ? "Conta do fornecedor" : "Conta do cliente",
        justification: "Justificação",
      };
      const jr = journals[doc.empresaId] ?? JOURNALS_DEFAULT;
      // Mudar de diário sem indicar o documento limpa o documento anterior (pertencia ao outro diário).
      const full: ClassificationPatch = patch.journal && patch.journal !== doc.journal && !("journalDoc" in patch) ? { ...patch, journalDoc: null } : patch;
      for (const [k, v] of Object.entries(full) as [keyof ClassificationPatch, string | null][]) {
        if (doc[k] === v) continue;
        const show = (x: string | null): string | null => {
          if (x === null) return null;
          if (k === "justification") return x;
          if (k === "journal") return `${x} ${journalName(jr, x)}`.trim();
          if (k === "journalDoc") return `${x} ${jr.flatMap((j) => j.documents).find((t) => t.code === x)?.name ?? ""}`.trim();
          return accountLabel(acc, x);
        };
        log({ entity: "lancamento", entityId: docId, field: labels[k], before: show(doc[k]), after: show(v) });
      }
      patchDoc(docId, (d) => ({ ...d, ...full, review: d.review === "aprovado" ? "revisto" : d.review }));
    },

    setReview(docId, state) {
      const doc = docs.find((d) => d.id === docId);
      if (!doc || doc.review === state) return;
      patchDoc(docId, (d) => ({
        ...d,
        review: state,
        reviewedBy: state === "pendente" ? undefined : user.name,
        approvedBy: state === "aprovado" ? user.name : undefined,
        approvedAt: state === "aprovado" ? nowIso() : undefined,
      }));
      log({ entity: "documento", entityId: docId, field: "Estado de revisão", before: REVIEW_LABEL[doc.review], after: REVIEW_LABEL[state] });
    },

    decideAsset(docId, accept, usefulLifeYears, location) {
      const doc = docs.find((d) => d.id === docId);
      if (!doc?.asset) return;
      patchDoc(docId, (d) => ({ ...d, asset: d.asset && { ...d.asset, decision: accept ? "aceite" : "rejeitado", usefulLifeYears: usefulLifeYears ?? d.asset.usefulLifeYears } }));
      log({ entity: "activo", entityId: docId, field: "Possível activo fixo", before: "Por decidir", after: accept ? "Aceite no mapa de meios fixos" : "Tratado como gasto" });
      if (!accept) return;
      const f = doc.fields;
      const empresaAssets = assets.filter((a) => a.empresaId === doc.empresaId);
      const next = Math.max(0, ...empresaAssets.map((a) => Number(a.code.slice(3)) || 0)) + 1;
      const iso = parseDatePt(f.date.value) ?? "";
      const baseCents = parseKz(f.base.value) ?? 0;
      setAssets((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          empresaId: doc.empresaId,
          code: `AF-${String(next).padStart(4, "0")}`,
          name: f.description.value ?? doc.asset!.category,
          acquisitionDate: iso,
          supplier: f.issuerName.value ?? "—",
          invoice: f.number.value ?? "—",
          docId,
          costCents: baseCents,
          account: doc.asset!.account,
          usefulLifeYears: usefulLifeYears ?? doc.asset!.usefulLifeYears,
          method: "quotas_constantes",
          location: location ?? "",
          state: "em_utilizacao",
        },
      ]);
    },

    updateAsset(id, patch) {
      const asset = assets.find((a) => a.id === id);
      if (!asset) return;
      const labels = { usefulLifeYears: "Vida útil (anos)", location: "Localização", state: "Estado", name: "Designação" } as const;
      for (const [k, v] of Object.entries(patch) as [keyof typeof labels, string | number][]) {
        if (asset[k] === v) continue;
        log({ entity: "activo", entityId: id, field: labels[k], before: String(asset[k] || "—"), after: String(v || "—") });
      }
      setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    },

    addAccount(empresaId, account) {
      setAccounts((prev) => ({ ...prev, [empresaId]: [...(prev[empresaId] ?? PGC_DEFAULT), account] }));
      log({ entity: "plano_contas", entityId: empresaId, field: "Nova conta", before: null, after: `${account.code} ${account.name}` });
    },

    addJournal(empresaId, journal) {
      setJournals((prev) => ({ ...prev, [empresaId]: [...(prev[empresaId] ?? JOURNALS_DEFAULT), journal] }));
      log({ entity: "diario", entityId: empresaId, field: "Novo diário", before: null, after: `${journal.code} ${journal.name}` });
    },

    addJournalDocument(empresaId, journalCode, document) {
      setJournals((prev) => ({
        ...prev,
        [empresaId]: (prev[empresaId] ?? JOURNALS_DEFAULT).map((j) =>
          j.code === journalCode ? { ...j, documents: [...j.documents, document].sort((a, b) => a.code.localeCompare(b.code)) } : j,
        ),
      }));
      log({ entity: "diario", entityId: empresaId, field: `Novo documento no diário ${journalCode}`, before: null, after: `${document.code} ${document.name}` });
    },

    confirmPeriod(batchId, period) {
      const batch = batches.find((b) => b.id === batchId);
      if (!batch) return;
      const updated = batchesRef.current.map((b) => (b.id === batchId ? { ...b, periodStart: period.start, periodEnd: period.end } : b));
      batchesRef.current = updated;
      setBatches(updated);
      log({
        entity: "envio",
        entityId: batchId,
        field: `Período do envio ${batch.code}`,
        before: batch.periodStart && batch.periodEnd ? `${formatDateLong(batch.periodStart)} – ${formatDateLong(batch.periodEnd)}` : "Sugerido",
        after: `${formatDateLong(period.start)} – ${formatDateLong(period.end)}`,
      });
    },

    addRegimeChange(change) {
      const entry: RegimeChange = { ...change, id: crypto.randomUUID(), user: user.name, at: nowIso() };
      const empresa = empresas.find((e) => e.id === change.empresaId);
      const own = regimes.filter((r) => r.empresaId === change.empresaId);
      const initial: RegimeChange[] =
        own.length || !empresa
          ? []
          : [{ id: `r-${empresa.id}`, empresaId: empresa.id, ivaRegime: empresa.ivaRegime, iiRegime: empresa.iiRegime, from: empresa.startDate, note: "Enquadramento no registo da empresa", user: "—", at: `${empresa.startDate}T00:00:00` }];
      const empresaChanges = [...initial, ...own, entry];
      const before = regimeAt(empresaChanges.slice(0, -1), change.from);
      setRegimes((prev) => [...prev, ...initial, entry]);
      const show = (r: Pick<RegimeChange, "ivaRegime" | "iiRegime"> | null) => (r ? `IVA: ${IVA_REGIME_LABEL[r.ivaRegime]} · II: ${II_REGIME_LABEL[r.iiRegime]}` : null);
      log({ entity: "empresa", entityId: change.empresaId, field: `Enquadramento fiscal a partir de ${formatDateLong(change.from)}`, before: show(before), after: show(entry) });
      // O perfil mostra o regime em vigor hoje.
      const today = regimeAt(empresaChanges, nowIso().slice(0, 10));
      if (today && empresa && (empresa.ivaRegime !== today.ivaRegime || empresa.iiRegime !== today.iiRegime)) {
        updateEmpresa(change.empresaId, { ivaRegime: today.ivaRegime, iiRegime: today.iiRegime });
      }
    },

    saveBalancete(empresaId, referenceDate, fileName) {
      const previous = balancetes.find((b) => b.empresaId === empresaId && b.referenceDate === referenceDate);
      // TODO(Supabase): guardar o ficheiro no Storage e pô-lo na fila de leitura.
      const saved: BalanceteState = { empresaId, referenceDate, fileName, lines: [], acknowledged: [], awaitingRead: true };
      setBalancetes((prev) => [...prev.filter((b) => !(b.empresaId === empresaId && b.referenceDate === referenceDate)), saved]);
      log({ entity: "balancete", entityId: empresaId, field: `Balancete de ${formatDateLong(referenceDate)}`, before: previous?.fileName ?? null, after: fileName });
      if (previous?.confirmedAt) {
        log({ entity: "balancete", entityId: empresaId, field: `Saldos iniciais de ${formatDateLong(referenceDate)}`, before: "Confirmados", after: "Por confirmar" });
      }
    },

    ackBalanceteIssue(empresaId, referenceDate, key) {
      setBalancetes((prev) => prev.map((b) => (b.empresaId === empresaId && b.referenceDate === referenceDate ? { ...b, acknowledged: [...new Set([...b.acknowledged, key])] } : b)));
      log({ entity: "balancete", entityId: empresaId, field: `Anomalia analisada no balancete de ${formatDateLong(referenceDate)}`, before: null, after: key });
    },

    confirmBalancete(empresaId, referenceDate) {
      setBalancetes((prev) => prev.map((b) => (b.empresaId === empresaId && b.referenceDate === referenceDate ? { ...b, confirmedBy: user.name, confirmedAt: nowIso() } : b)));
      log({ entity: "balancete", entityId: empresaId, field: `Saldos iniciais de ${formatDateLong(referenceDate)}`, before: "Por confirmar", after: "Confirmados" });
    },

    recordExport(r) {
      setExports((prev) => [{ ...r, id: crypto.randomUUID(), user: user.name, at: nowIso() }, ...prev]);
    },
  };

  return <StoreContext value={store}>{children}</StoreContext>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore deve ser usado dentro de <StoreProvider>");
  return ctx;
}

/** Dados da empresa activa, já filtrados. */
export function useEmpresaData() {
  const { current } = useEmpresa();
  const s = useStore();
  const accounts = s.accounts[current.id] ?? PGC_DEFAULT;
  const batches = s.batches.filter((b) => b.empresaId === current.id);
  const balancetes = s.balancetes.filter((b) => b.empresaId === current.id).sort((a, b) => b.referenceDate.localeCompare(a.referenceDate));
  const journals = s.journals[current.id] ?? JOURNALS_DEFAULT;
  const docs = s.docs.filter((d) => d.empresaId === current.id);
  const ownRegimes = s.regimes.filter((r) => r.empresaId === current.id);
  // Empresa registada nesta sessão: o enquadramento do registo vale desde o início de actividade.
  const regimes: RegimeChange[] = ownRegimes.length
    ? ownRegimes
    : [{ id: `r-${current.id}`, empresaId: current.id, ivaRegime: current.ivaRegime, iiRegime: current.iiRegime, from: current.startDate, note: "Enquadramento no registo da empresa", user: "—", at: `${current.startDate}T00:00:00` }];

  const periods = new Map<string, BatchPeriod>();
  for (const b of batches) {
    const suggestion = suggestPeriod(docs.filter((d) => d.batchId === b.id).map((d) => parseDatePt(d.fields.date.value)));
    const confirmed = !!(b.periodStart && b.periodEnd);
    periods.set(b.id, {
      period: confirmed ? { start: b.periodStart!, end: b.periodEnd! } : (suggestion?.period ?? null),
      confirmed,
      suggestion,
    });
  }
  const periodOf = (batchId: string): BatchPeriod => periods.get(batchId) ?? { period: null, confirmed: false, suggestion: null };

  return {
    empresa: current,
    accounts,
    journals,
    batches,
    docs,
    regimes,
    periodOf,
    /** Código do documento do Primavera para o lançamento (escolhido ou único do diário) */
    journalDocOf: (d: Doc) => effectiveJournalDoc(journals, d.journal, d.journalDoc),
    assets: s.assets.filter((a) => a.empresaId === current.id),
    /** Todos os balancetes da empresa, do mais recente para o mais antigo */
    balancetes,
    /** O mais recente já lido, com contas e saldos */
    balancete: balancetes.find((b) => !b.awaitingRead) ?? null,
    exports: s.exports.filter((x) => x.empresaId === current.id),
    ctxFor: (d: Doc) => {
      const date = parseDatePt(d.fields.date.value);
      // Sem data legível, usa o regime actual da empresa.
      const regime = date ? regimeAt(regimes, date) : null;
      return { empresa: current, accounts, period: periodOf(d.batchId).period, ivaRegime: regime?.ivaRegime ?? current.ivaRegime };
    },
  };
}
