"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

/**
 * Mostra o conteúdo com movimento quando entra no ecrã (uma só vez).
 * "up" sobe; "scale" sobe e cresce ligeiramente (imagens); "fade" só aparece.
 */
export function Reveal({
  children,
  delay = 0,
  variant = "up",
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  variant?: "up" | "scale" | "fade";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-reveal={shown ? "in" : "out"} data-variant={variant} className={className} style={{ "--d": `${delay}ms` } as React.CSSProperties}>
      {children}
    </div>
  );
}

/** Título que sobe palavra a palavra ao carregar. */
export function RiseTitle({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <h1 className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="rise-word">
          <span style={{ "--d": `${delay + i * 70}ms` } as React.CSSProperties}>{w}</span>
          {" "}
        </span>
      ))}
    </h1>
  );
}

const NAV = [
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Funcionalidades", href: "#funcionalidades" },
  { label: "Preços", href: "#precos" },
  { label: "Perguntas", href: "#perguntas" },
];

const NAV_IDS = NAV.map((n) => n.href.slice(1));

/** Secção que está a meio do ecrã, para marcar a ligação activa. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => io.observe(e));
    const onTop = () => {
      if (window.scrollY < 200) setActive("");
    };
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [ids]);
  return active;
}

/** Navegação fixa: transparente sobre o hero, branca depois de descer; menu próprio no telemóvel. */
export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(NAV_IDS);
  const solid = scrolled || open;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Menu aberto: sem scroll por trás; fecha com Esc ou ao passar para ecrã largo
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const mq = matchMedia("(min-width: 1024px)");
    const onMq = () => {
      if (mq.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color] duration-300",
        solid ? "bg-white/95 text-night shadow-[0_1px_0_rgba(14,14,16,0.08)] backdrop-blur-md" : "bg-transparent text-night",
      )}
    >
      <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between gap-6 px-5 sm:h-24 sm:px-8">
        <Link href="/" aria-label="MIURA, início" onClick={() => setOpen(false)}>
          <Logo className="h-[28px] sm:h-[30px]" />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => {
            const isActive = active === n.href.slice(1);
            return (
              <a
                key={n.href}
                href={n.href}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "rounded-[10px] px-3.5 py-2 text-[15px] font-medium transition-colors",
                  solid
                    ? isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-neutral-700 hover:bg-neutral-100 hover:text-night"
                    : isActive
                      ? "bg-white/45 text-night"
                      : "text-night/80 hover:bg-white/35 hover:text-night",
                )}
              >
                {n.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/entrar"
            className={cn(
              "hidden h-11 items-center rounded-[10px] px-6 text-[15px] font-medium transition-colors sm:inline-flex",
              solid ? "bg-neutral-100 text-night hover:bg-neutral-200" : "bg-white/50 text-night hover:bg-white/80",
            )}
          >
            Entrar
          </Link>
          <Link
            href="/entrar?modo=criar"
            className={cn(
              "hidden h-11 items-center rounded-[10px] px-5 text-[15px] font-semibold transition-colors min-[400px]:inline-flex",
              solid ? "bg-brand-600 text-white hover:bg-brand-700" : "bg-night text-white hover:bg-neutral-800",
            )}
          >
            Criar conta
          </Link>
          <button
            type="button"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="menu-site"
            onClick={() => setOpen((o) => !o)}
            className={cn(
              "grid size-11 place-items-center rounded-[10px] transition-colors lg:hidden",
              solid ? "bg-neutral-100 text-night hover:bg-neutral-200" : "bg-white/50 text-night hover:bg-white/80",
            )}
          >
            <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} size={22} />
          </button>
        </div>
      </div>

      {/* Menu do telemóvel e tablet */}
      {open && (
        <div
          id="menu-site"
          className="h-[calc(100dvh-72px)] overflow-y-auto border-t border-neutral-200 bg-white px-5 pt-2 pb-8 text-night sm:h-[calc(100dvh-6rem)] sm:px-8 lg:hidden"
        >
          <nav aria-label="Menu" className="flex flex-col">
            {NAV.map((n, i) => (
              <a
                key={n.href}
                href={n.href}
                onClick={(e) => {
                  // Fecha o menu primeiro (repõe o scroll) e só depois desliza até à secção
                  e.preventDefault();
                  setOpen(false);
                  requestAnimationFrame(() => {
                    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
                    document.getElementById(n.href.slice(1))?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
                    history.replaceState(null, "", n.href);
                  });
                }}
                className="fade-up border-b border-neutral-100 py-4 text-[22px] font-semibold tracking-[-0.02em]"
                style={{ "--d": `${i * 50}ms` } as React.CSSProperties}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="fade-up mt-8 grid gap-3 sm:grid-cols-2" style={{ "--d": "220ms" } as React.CSSProperties}>
            <Link href="/entrar?modo=criar" className="inline-flex h-12 items-center justify-center rounded-[12px] bg-brand-600 text-[15px] font-semibold text-white">
              Criar conta
            </Link>
            <Link href="/entrar" className="inline-flex h-12 items-center justify-center rounded-[12px] bg-neutral-100 text-[15px] font-semibold text-night">
              Entrar
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
