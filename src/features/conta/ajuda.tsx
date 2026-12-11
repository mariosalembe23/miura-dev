"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Call02Icon, KeyboardIcon, Mail01Icon, Message01Icon } from "@hugeicons/core-free-icons";
import { Group } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Faq } from "@/features/painel/faq";
import { ShortcutsList } from "@/features/painel/shortcuts";

export function Ajuda() {
  const [topic, setTopic] = useState("leitura");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (subject.trim().length < 3 || message.trim().length < 10) return setError("Indique o assunto e descreva a situação (pelo menos 10 caracteres).");
    setError(null);
    setSubject("");
    setMessage("");
    toast.success("Pedido enviado", { description: "A equipa de suporte responde por email em 1 dia útil." });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { icon: Mail01Icon, title: "Email", text: "suporte@miura.ao", hint: "Resposta em 1 dia útil" },
          { icon: Call02Icon, title: "Telefone", text: "+244 900 000 000", hint: "Dias úteis, 8h–17h" },
        ].map((c, i) => (
          <div key={c.title} className="intro flex items-center gap-4 rounded-[16px] border border-neutral-200 bg-surface p-4" style={{ "--d": `${i * 60}ms` } as React.CSSProperties}>
            <span className="grid size-11 place-items-center rounded-[12px] bg-brand-50 text-brand-700">
              <HugeiconsIcon icon={c.icon} size={20} />
            </span>
            <div>
              <p className="text-[14px] text-neutral-500">{c.title}</p>
              <p className="text-[16px] font-medium">{c.text}</p>
              <p className="text-[13px] text-neutral-500">{c.hint}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Group title="Pedir ajuda" icon={Message01Icon} delay={120}>
          <form onSubmit={send} className="space-y-4 p-4">
            <Field>
              <FieldLabel htmlFor="h-topic">Tema</FieldLabel>
              <Select value={topic} onValueChange={setTopic}>
                <SelectTrigger id="h-topic" className="h-11 w-full text-[15px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="leitura">Leitura de documentos</SelectItem>
                  <SelectItem value="classificacao">Classificação e contas</SelectItem>
                  <SelectItem value="mapas">Mapas e exportação</SelectItem>
                  <SelectItem value="conta">Conta e acessos</SelectItem>
                  <SelectItem value="outro">Outro</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="h-subject">Assunto</FieldLabel>
              <Input id="h-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="h-msg">Mensagem</FieldLabel>
              <Textarea id="h-msg" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Indique a empresa, o envio ou o n.º da factura, se aplicável." />
            </Field>
            {error && <FieldError>{error}</FieldError>}
            <div className="flex justify-end">
              <Button type="submit">Enviar pedido</Button>
            </div>
          </form>
        </Group>
        <Group title="Atalhos de teclado" icon={KeyboardIcon} delay={180}>
          <div className="px-4 py-1">
            <ShortcutsList />
          </div>
        </Group>
      </div>

      <Faq />
    </div>
  );
}
