"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export type Theme = "light" | "dark" | "system";

const KEY = "miura-theme";
const EVENT = "miura-theme";

/** Páginas sempre claras; cada uma inclui também `<ForceLight />`, para a navegação dentro da aplicação. */
const LIGHT_PATHS = ["/", "/entrar", "/criar-conta", "/pagamento"];

/** Script inline no <head>: aplica o tema antes da primeira pintura (sem piscar). */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${KEY}")||"system";var d=!${JSON.stringify(LIGHT_PATHS)}.includes(location.pathname)&&(t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches));var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(_){}})()`;

function read(): Theme {
  const t = localStorage.getItem(KEY);
  return t === "light" || t === "dark" ? t : "system";
}

function isDark(t: Theme) {
  return t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
}

function apply(t: Theme) {
  const dark = isDark(t);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function setTheme(t: Theme) {
  localStorage.setItem(KEY, t);
  apply(t);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const onMedia = () => {
    if (read() === "system") apply("system");
    cb();
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  media.addEventListener("change", onMedia);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
    media.removeEventListener("change", onMedia);
  };
}

/** Preferência guardada ("system" no servidor). */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "system");
}

/** Tema efectivamente aplicado agora. */
export function useResolvedDark(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}

/** Botão do topo: alterna entre claro e escuro. */
export function ThemeToggle({ className }: { className?: string }) {
  const dark = useResolvedDark();
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Mudar para modo claro" : "Mudar para modo escuro"}
      title={dark ? "Modo claro" : "Modo escuro"}
      className={cn(
        "grid size-9 cursor-pointer place-items-center rounded-[10px] text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-night",
        className,
      )}
    >
      <HugeiconsIcon icon={dark ? Sun03Icon : Moon02Icon} size={19} />
    </button>
  );
}

/** O site público, a entrada e a criação de conta são sempre claros: tira o modo escuro ao entrar e repõe o tema guardado ao sair. */
export function ForceLight() {
  // Antes da pintura, para não piscar escuro ao vir do painel.
  useLayoutEffect(() => {
    const e = document.documentElement;
    e.classList.remove("dark");
    e.style.colorScheme = "light";
    return () => apply(read());
  }, []);
  return null;
}
