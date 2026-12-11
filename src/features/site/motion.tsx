"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, CheckmarkCircle02Icon, Menu01Icon } from "@hugeicons/core-free-icons";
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

const STACK_MS = 2800;

/**
 * Cartões empilhados como notificações: o da frente sobe e sai, o seguinte avança, sem fim.
 * Pára enquanto o rato está por cima. Com movimento reduzido, mostra a lista completa.
 */
export function CardStack({ items }: { items: string[] }) {
  const [front, setFront] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setFront((f) => (f + 1) % items.length), STACK_MS);
    return () => window.clearInterval(id);
  }, [paused, items.length]);

  return (
    <>
      <div
        aria-hidden
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative mx-auto h-[112px] max-w-[460px] motion-reduce:hidden"
      >
        {items.map((text, i) => {
          const pos = (i - front + items.length) % items.length;
          return (
            <div
              key={text}
              data-pos={pos === items.length - 1 ? "out" : Math.min(pos, 3)}
              className="stack-card absolute inset-x-0 top-0 flex h-[84px] items-center gap-3.5 rounded-[16px] bg-white px-5 text-left text-[16px] leading-snug font-medium text-night shadow-[0_14px_34px_-14px_rgba(20,50,80,0.4)]"
            >
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={24} className="shrink-0 text-brand-600" />
              <span>{text}</span>
            </div>
          );
        })}
      </div>
      <ul className="sr-only motion-reduce:not-sr-only motion-reduce:mx-auto motion-reduce:grid motion-reduce:max-w-[980px] motion-reduce:gap-3 motion-reduce:text-left sm:motion-reduce:grid-cols-2">
        {items.map((text) => (
          <li key={text} className="rounded-[14px] bg-white/60 p-4 text-[15px] leading-snug text-night">
            {text}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Faixa horizontal com botões anterior/seguinte; também desliza com o dedo, o trackpad e o teclado. */
export function Carousel({ label, header, children }: { label: string; header: React.ReactNode; children: React.ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  function move(direction: 1 | -1) {
    const el = track.current;
    const [a, b] = el ? Array.from(el.children, (c) => (c as HTMLElement).offsetLeft) : [];
    if (!el || a === undefined || b === undefined) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (b - a), behavior: smooth ? "smooth" : "auto" });
  }

  const button =
    "grid size-12 cursor-pointer place-items-center rounded-[12px] bg-neutral-100 text-night transition-colors hover:bg-neutral-200 disabled:cursor-default disabled:text-neutral-300 disabled:hover:bg-neutral-100";

  return (
    <div role="region" aria-label={label}>
      <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
        {header}
        <div className="flex gap-2">
          <button type="button" aria-label="Testemunho anterior" disabled={edge.start} onClick={() => move(-1)} className={button}>
            <HugeiconsIcon icon={ArrowLeft01Icon} size={22} />
          </button>
          <button type="button" aria-label="Testemunho seguinte" disabled={edge.end} onClick={() => move(1)} className={button}>
            <HugeiconsIcon icon={ArrowRight01Icon} size={22} />
          </button>
        </div>
      </div>
      <ul ref={track} tabIndex={0} aria-label={label} className="site-track relative mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto outline-none">
        {children}
      </ul>
    </div>
  );
}

const NAV = [
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Funcionalidades", href: "#funcionalidades" },
  { label: "Preços", href: "#precos" },
  { label: "Perguntas", href: "#perguntas" },
];

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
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

        <nav aria-label="Principal" className="hidden items-center gap-3 lg:flex xl:gap-6">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className={cn(
                "rounded-[10px] px-4 py-2 text-[15px] font-medium transition-colors",
                solid ? "text-neutral-700 hover:bg-neutral-100 hover:text-night" : "text-night/80 hover:bg-white/35 hover:text-night",
              )}
            >
              {n.label}
            </a>
          ))}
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
