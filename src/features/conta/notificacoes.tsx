"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Mail01Icon, Notification03Icon } from "@hugeicons/core-free-icons";
import { Group } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

const EVENTS = [
  { key: "lote", label: "Envio processado", text: "Quando um envio termina a leitura, validação e classificação." },
  { key: "revisao", label: "Documentos que requerem revisão", text: "Facturas com campos incertos ou questões na validação." },
  { key: "nao_conforme", label: "Documentos não conformes", text: "Documentos que não podem ser reconhecidos (ex.: proformas)." },
  { key: "balancete", label: "Balancete por confirmar", text: "Anomalias no balancete ou saldos iniciais por confirmar." },
  { key: "exportacao", label: "Exportação concluída", text: "Quando um mapa em Excel fica pronto." },
  { key: "resumo", label: "Resumo semanal", text: "Às segundas-feiras: o que falta rever e aprovar em cada empresa." },
] as const;

type Key = (typeof EVENTS)[number]["key"];
type Prefs = Record<Key, { app: boolean; email: boolean }>;

export function Notificacoes() {
  const [prefs, setPrefs] = useState<Prefs>({
    lote: { app: true, email: true },
    revisao: { app: true, email: false },
    nao_conforme: { app: true, email: true },
    balancete: { app: true, email: false },
    exportacao: { app: true, email: false },
    resumo: { app: false, email: true },
  });
  const toggle = (k: Key, ch: "app" | "email") => setPrefs((p) => ({ ...p, [k]: { ...p[k], [ch]: !p[k][ch] } }));

  return (
    <div className="space-y-6">
      <Group title="Quando avisar" icon={Notification03Icon} bodyClassName="overflow-hidden">
        <div className="hidden grid-cols-[1fr_96px_96px] border-b border-neutral-200 bg-neutral-50/80 px-4 py-2.5 text-[14px] font-medium text-neutral-700 sm:grid">
          <span>Acontecimento</span>
          <span className="text-center">Na aplicação</span>
          <span className="text-center">Por email</span>
        </div>
        <ul className="divide-y divide-neutral-100">
          {EVENTS.map((e) => (
            <li key={e.key} className="grid items-center gap-3 px-4 py-3.5 sm:grid-cols-[1fr_96px_96px]">
              <div>
                <p className="text-[15px] font-medium">{e.label}</p>
                <p className="text-[14px] text-neutral-500">{e.text}</p>
              </div>
              <label className="flex items-center gap-2 text-[14px] sm:justify-center">
                <Switch checked={prefs[e.key].app} onCheckedChange={() => toggle(e.key, "app")} aria-label={`${e.label} na aplicação`} />
                <span className="sm:sr-only">Na aplicação</span>
              </label>
              <label className="flex items-center gap-2 text-[14px] sm:justify-center">
                <Switch checked={prefs[e.key].email} onCheckedChange={() => toggle(e.key, "email")} aria-label={`${e.label} por email`} />
                <span className="sm:sr-only">Por email</span>
              </label>
            </li>
          ))}
        </ul>
      </Group>
      <Group title="Email de envio" icon={Mail01Icon} delay={60}>
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-neutral-600">Os avisos por email são enviados para o email do seu perfil.</p>
          <Button onClick={() => toast.success("Preferências guardadas")}>Guardar preferências</Button>
        </div>
      </Group>
    </div>
  );
}
