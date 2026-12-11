import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  BalanceScaleIcon,
  Briefcase01Icon,
  Building03Icon,
  CheckListIcon,
  CheckmarkCircle02Icon,
  CheckmarkSquare02Icon,
  City01Icon,
  Clock01Icon,
  DocumentValidationIcon,
  FileSearchIcon,
  FolderUploadIcon,
  LockIcon,
  QuoteUpIcon,
  ScanIcon,
  UserIcon,
  Xls02Icon,
} from "@hugeicons/core-free-icons";
import { Logo } from "@/components/brand/logo";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ReviewPill, ValidationPill } from "@/features/dados/ui";
import { cn } from "@/lib/utils";
import activosImg from "./images/activos.png";
import ceuImg from "./images/ceu.jpg";
import mapaImg from "./images/mapa.png";
import painelImg from "./images/painel.png";
import relvaImg from "./images/relva.webp";
import revisaoImg from "./images/revisao-escuro.png";
import { Reveal, RiseTitle, SiteNav } from "./motion";

/* ——— Conteúdo ——— */

const FACTS = [
  { value: "82/01", label: "Plano de contas padrão do PGC, ajustável ao da empresa" },
  { value: "14%", label: "Taxa geral do IVA, calculada e verificada em código" },
  { value: ".xlsx", label: "Mapas prontos para lançar no Primavera" },
  { value: "Kz", label: "Valores em 1 234,56 Kz e datas em dd/mm/aaaa" },
];

const STEPS = [
  { icon: FolderUploadIcon, title: "Carregue os documentos", text: "Arraste uma factura, várias ou a pasta inteira da empresa e indique o período." },
  { icon: ScanIcon, title: "O MIURA prepara", text: "Lê cada factura, verifica as regras e sugere o diário e as contas a débito e a crédito." },
  { icon: CheckListIcon, title: "Revê e aprova", text: "Compara cada valor com a factura original, corrige o que for preciso e aprova." },
  { icon: Xls02Icon, title: "Exporta", text: "Descarrega os mapas em Excel e lança no Primavera, como já faz hoje." },
];

const SMALL_FEATURES = [
  { icon: FileSearchIcon, title: "Leitura com confiança", text: "Cada campo lido mostra o nível de confiança. O que é incerto fica destacado." },
  { icon: BalanceScaleIcon, title: "Balancete e saldos iniciais", text: "Verifica se o balancete está equilibrado antes de o aceitar como ponto de partida." },
  { icon: Clock01Icon, title: "Histórico completo", text: "Cada alteração fica registada: quem, quando, o valor anterior e o novo." },
];

const REVIEW_POINTS = [
  "A factura original, com os campos lidos destacados",
  "O que foi lido, campo a campo, com os incertos assinalados",
  "As contas sugeridas e o fundamento da classificação",
  "O resultado da validação e o histórico de alterações",
];

const PRINCIPLES = [
  { icon: CheckListIcon, title: "O contabilista decide", text: "O MIURA sugere. Nada é aprovado sem a sua acção." },
  { icon: DocumentValidationIcon, title: "Nada é inventado", text: "Um dado que não está na factura fica marcado como em falta." },
  { icon: ScanIcon, title: "Tudo é rastreável", text: "Cada valor liga à zona da factura de onde foi lido." },
  { icon: LockIcon, title: "Dados isolados", text: "Cada contabilista só vê as empresas a que tem acesso." },
];

// TODO(preços): valores e limites de EXEMPLO, a definir pela equipa MIURA antes de publicar.
/**
 * TODO: substituir por testemunhos reais, com autorização de quem os deu, e retirar `example`.
 * Enquanto `example` estiver activo, o cartão mostra a etiqueta "Exemplo".
 */
const TESTIMONIALS: { quote: string; name: string; role: string; example?: boolean }[] = [
  { quote: "Aqui fica a opinião de um contabilista sobre o tempo que hoje gasta a lançar facturas à mão.", name: "Nome do contabilista", role: "Gabinete, cidade", example: true },
  { quote: "Aqui fica o que achou de comparar a factura original com os campos lidos, lado a lado.", name: "Nome do contabilista", role: "Gabinete, cidade", example: true },
  { quote: "Aqui fica o que pensa de receber os mapas em Excel, prontos para lançar no Primavera.", name: "Nome do contabilista", role: "Gabinete, cidade", example: true },
];

const PLANS = [
  {
    name: "Essencial",
    icon: Building03Icon,
    price: "35 000",
    period: "Kz / mês",
    badge: "1 empresa",
    text: "Para quem acompanha uma empresa.",
    includes: "",
    features: ["Até 300 documentos por mês", "Leitura, validação e classificação", "Ecrã de revisão com histórico", "Mapa de receitas e despesas em Excel"],
    cta: "Começar",
    href: "/entrar?modo=criar",
    featured: false,
  },
  {
    name: "Gabinete",
    icon: Briefcase01Icon,
    price: "95 000",
    period: "Kz / mês",
    badge: "10 empresas",
    text: "Para gabinetes com várias empresas.",
    includes: "Tudo do Essencial, mais:",
    features: ["Até 2 000 documentos por mês", "Balancete e saldos iniciais", "Meios fixos e depreciação", "Plano de contas e diários por empresa", "Suporte prioritário"],
    cta: "Começar",
    href: "/entrar?modo=criar",
    featured: true,
  },
  {
    name: "Personalizado",
    icon: City01Icon,
    price: "Sob consulta",
    period: "",
    badge: "Sem limite",
    text: "Para grandes volumes e necessidades próprias.",
    includes: "Tudo do Gabinete, mais:",
    features: ["Empresas sem limite", "Volume de documentos à medida", "Ajuda a configurar o plano de contas", "Acompanhamento dedicado"],
    cta: "Falar connosco",
    href: "/entrar",
    featured: false,
  },
];

const FAQ = [
  {
    q: "O MIURA substitui o contabilista?",
    a: "Não. O MIURA trata do trabalho repetitivo depois de os documentos estarem organizados: ler, validar e sugerir a classificação. A revisão e a aprovação são sempre suas.",
  },
  {
    q: "Que documentos posso enviar?",
    a: "Facturas de compras e vendas em JPG, PNG ou PDF, incluindo PDF com várias facturas e documentos digitalizados. Os duplicados são detectados automaticamente.",
  },
  {
    q: "A IA pode escolher uma conta que não existe?",
    a: "Não. A classificação só pode devolver contas do plano da empresa. Se for preciso uma subconta nova, a linha fica para revisão e é o contabilista quem a cria.",
  },
  {
    q: "Como chego ao Primavera?",
    a: "Exporta o mapa de receitas e despesas e o mapa de meios fixos em Excel (.xlsx), com filtros por data, fornecedor, conta, diário e situação fiscal, e lança no Primavera.",
  },
  {
    q: "Os dados de uma empresa ficam visíveis para outras?",
    a: "Não. Cada empresa fica isolada e só os contabilistas com acesso a ela vêem os seus documentos e mapas.",
  },
];

/* ——— Página ——— */

export function SiteHome() {
  return (
    <>
      <SiteNav />
      <main>
        <Hero />
        <Statement />
        <HowItWorks />
        <Features />
        <ReviewShowcase />
        <Principles />
        <Testimonials />
        <Pricing />
        <Questions />
      </main>
      <SiteFooter />
    </>
  );
}

function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1280px] px-5 sm:px-8", className)}>{children}</div>;
}

/** Serifada dos títulos do site (a mesma do hero); o texto corrido fica em Jakarta. */
const SERIF = "font-[family-name:var(--font-hero)] font-medium lining-nums";
const H2 = cn(SERIF, "text-balance text-[36px] leading-[1.06] tracking-[-0.03em] sm:text-[46px] lg:text-[54px]");
const LEAD = "text-[17px] leading-relaxed text-neutral-600 sm:text-[18px]";
const H3 = cn(SERIF, "text-[27px] leading-[1.12] tracking-[-0.02em] sm:text-[30px]");
const H3_SMALL = cn(SERIF, "text-[24px] leading-[1.15] tracking-[-0.015em] sm:text-[26px]");

function PrimaryButton({ href, children, inverse }: { href: string; children: React.ReactNode; inverse?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-1.5 rounded-[12px] px-6 text-[15px] font-semibold transition-colors",
        inverse ? "bg-white text-night hover:bg-brand-50" : "bg-brand-600 text-white hover:bg-brand-700",
      )}
    >
      {children}
    </Link>
  );
}

function delay(ms: number) {
  return { "--d": `${ms}ms` } as React.CSSProperties;
}

/* ——— Hero ——— */

/**
 * Céu atrás e colina de relva à frente do que estiver na secção (que tem de ser `relative isolate`).
 * Fotografias CC0 (Wikimedia Commons): "Verdant hill by a forest", de Ashim D'Silva,
 * e "Backdrop - Autumn Field - 24", de Sergej Majboroda (Poly Haven), recortadas e tratadas.
 */
function Sky({ priority }: { priority?: boolean }) {
  return <Image src={ceuImg} alt="" fill priority={priority} sizes="100vw" className="-z-10 object-cover" />;
}

function Hill({ priority }: { priority?: boolean }) {
  return (
    <Image
      src={relvaImg}
      alt=""
      priority={priority}
      sizes="(min-width: 900px) 100vw, 900px"
      className="pointer-events-none absolute bottom-[min(-1px,calc((1440px-100vw)*0.25))] left-1/2 h-auto w-full max-w-none min-w-[900px] -translate-x-1/2"
    />
  );
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#a9c9e4] pt-28 sm:pt-36 lg:pt-40">
      <Sky priority />

      <Container className="text-center">
        <RiseTitle
          text="Das facturas ao Primavera, sem digitar"
          className={cn(SERIF, "mx-auto max-w-[740px] text-[46px] leading-[1.02] tracking-[-0.035em] text-balance text-night sm:text-[64px] lg:text-[74px]")}
        />
        <p className="fade-up mx-auto mt-5 max-w-[620px] text-[17px] leading-relaxed text-balance text-night/75 sm:text-[18px]" style={delay(450)}>
          O MIURA lê, valida e classifica as facturas de compras e vendas. Você revê, corrige e aprova, e exporta os mapas prontos para lançar.
        </p>
        <div className="fade-up mx-auto mt-7 grid max-w-[320px] gap-3 sm:flex sm:max-w-none sm:justify-center" style={delay(600)}>
          <Link
            href="/entrar?modo=criar"
            className="inline-flex h-12 items-center justify-center rounded-[10px] bg-night px-7 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(14,14,16,0.5)] transition-colors hover:bg-neutral-800"
          >
            Começar agora
          </Link>
          <a
            href="#como-funciona"
            className="inline-flex h-12 items-center justify-center gap-1.5 rounded-[10px] bg-white/60 px-6 text-[15px] font-semibold text-night transition-colors hover:bg-white/85"
          >
            Como funciona
            <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
          </a>
        </div>
      </Container>

      <Container className="mt-10 sm:mt-11">
        <div className="mx-auto aspect-[1.1] max-w-[1080px] overflow-hidden rounded-t-[14px] bg-white shadow-[0_30px_80px_-20px_rgba(20,50,80,0.35)] sm:aspect-[1.95] sm:rounded-t-[18px]">
          <Image
            src={painelImg}
            alt="Painel de trabalho do MIURA com o estado dos documentos do período"
            priority
            sizes="(min-width: 1144px) 1080px, (min-width: 640px) 100vw, 150vw"
            className="block h-full w-full object-cover object-left-top"
          />
        </div>
      </Container>

      <Hill priority />
    </section>
  );
}

/* ——— Secções ——— */

function Statement() {
  return (
    <section aria-label="Feito para Angola" className="py-28 sm:py-36">
      <Container>
        <Reveal>
          <p className={cn(SERIF, "max-w-[980px] text-[30px] leading-[1.15] tracking-[-0.025em] sm:text-[40px] lg:text-[48px]")}>
            Feito para a contabilidade angolana.{" "}
            <span className="text-neutral-400">Plano de contas do PGC, IVA a 14% e mapas no formato que o Primavera espera.</span>
          </p>
        </Reveal>
        <div className="mt-20 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((f, i) => (
            <Reveal key={f.value} delay={i * 90} className="border-t border-neutral-200 pt-6">
              <p className={cn(SERIF, "text-[46px] leading-none tracking-[-0.03em] text-brand-600 lg:text-[56px]")}>{f.value}</p>
              <p className="mt-4 max-w-[260px] text-[17px] leading-relaxed text-neutral-600">{f.label}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-24 py-24">
      <Container className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal>
            <h2 className={H2}>
              Quatro passos. <br />A decisão é sempre&nbsp;sua.
            </h2>
            <p className={cn(LEAD, "mt-6 max-w-[440px]")}>Os documentos chegam organizados. O MIURA faz o trabalho repetitivo que vem a seguir.</p>
          </Reveal>
        </div>
        <ol className="space-y-5">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <Reveal>
                <div className="rounded-[32px] bg-neutral-100 p-8 sm:p-10">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-full bg-white text-brand-600">
                      <HugeiconsIcon icon={s.icon} size={26} />
                    </span>
                    <span className="text-[17px] font-semibold text-neutral-400 tabular-nums">0{i + 1}</span>
                  </div>
                  <h3 className={cn(H3, "mt-10")}>{s.title}</h3>
                  <p className="mt-3 max-w-[520px] text-[17px] leading-relaxed text-neutral-600">{s.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

function Features() {
  return (
    <section id="funcionalidades" className="scroll-mt-24 py-24">
      <Container>
        <Reveal className="mx-auto max-w-[860px] text-center">
          <h2 className={H2}>Tudo o que o fecho do mês precisa</h2>
          <p className={cn(LEAD, "mx-auto mt-6 max-w-[620px]")}>Da leitura da factura ao mapa final, cada passo fica visível e pode ser corrigido.</p>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-5 lg:grid-cols-12 [&>*]:min-w-0">
          {/* Mapa de receitas e despesas */}
          <Reveal variant="scale" className="lg:col-span-7">
            <article className="flex h-full flex-col overflow-hidden rounded-[32px] bg-neutral-100">
              <div className="p-8 sm:p-10">
                <h3 className={H3}>Mapa de receitas e despesas</h3>
                <p className="mt-3 max-w-[480px] text-[17px] leading-relaxed text-neutral-600">Uma linha por documento, com contas, diário e situação fiscal, pronta a exportar.</p>
              </div>
              <div className="mt-auto pl-8 sm:pl-10">
                <div className="overflow-hidden rounded-tl-[18px] shadow-[0_20px_50px_-20px_rgba(14,14,16,0.25)]">
                  <Image
                    src={mapaImg}
                    alt="Mapa de receitas e despesas com as facturas do mês"
                    sizes="(min-width: 1024px) 900px, 130vw"
                    className="block h-auto w-[130%] max-w-none"
                  />
                </div>
              </div>
            </article>
          </Reveal>

          {/* Validação, com as etiquetas reais da aplicação */}
          <Reveal delay={100} className="lg:col-span-5">
            <article className="flex h-full flex-col rounded-[32px] bg-brand-600 p-8 text-white sm:p-10">
              <h3 className={H3}>Validação em três estados</h3>
              <p className="mt-3 text-[17px] leading-relaxed text-white/80">Cada factura mostra o estado e a regra aplicada, para saber logo o que precisa de atenção.</p>
              <ul className="mt-10 space-y-3 lg:mt-auto lg:pt-10">
                {(
                  [
                    ["conforme", "FT 2026/0412", "Cumpre os requisitos verificados"],
                    ["requer_revisao", "FR 2026/5521", "IVA lido diferente do calculado"],
                    ["nao_conforme", "PF 2026/019", "Proforma não é documento fiscal"],
                  ] as const
                ).map(([status, doc, reason]) => (
                  <li key={doc} className="flex flex-col items-start gap-2 rounded-[18px] bg-white p-4 text-night min-[440px]:flex-row min-[440px]:items-center min-[440px]:justify-between min-[440px]:gap-4">
                    <span className="min-w-0">
                      <span className="block text-[16px] font-semibold">{doc}</span>
                      <span className="block text-[14px] text-neutral-500 min-[440px]:truncate">{reason}</span>
                    </span>
                    <span className="shrink-0">
                      <ValidationPill status={status} />
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>

          {/* Classificação */}
          <Reveal className="lg:col-span-5">
            <article className="flex h-full flex-col rounded-[32px] bg-neutral-100 p-8 sm:p-10">
              <h3 className={H3}>Classificação pelo seu plano</h3>
              <p className="mt-3 text-[17px] leading-relaxed text-neutral-600">Só sugere contas que existem no plano da empresa, com a justificação ao lado.</p>
              <div className="mt-10 lg:mt-auto lg:pt-10">
                <div className="overflow-hidden rounded-[18px] bg-white text-[15px]">
                  {[
                    ["Débito", "75.2.17", "Material de escritório", "85 000,00"],
                    ["Débito", "34.5.1.3", "IVA suportado", "11 900,00"],
                    ["Crédito", "32.1.2.1", "Fornecedores", "96 900,00"],
                  ].map(([side, code, name, value]) => (
                    <div key={code} className="grid grid-cols-[4.25rem_1fr_auto] items-center gap-3 border-b border-neutral-100 px-5 py-4 last:border-0">
                      <span className="text-[13px] font-medium text-neutral-500">{side}</span>
                      <span className="min-w-0 truncate">
                        <span className="font-semibold tabular-nums">{code}</span> <span className="text-neutral-600">{name}</span>
                      </span>
                      <span className="font-medium tabular-nums">{value}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[14px] text-neutral-500">Exemplo: compra de material de escritório, em Kz.</p>
              </div>
            </article>
          </Reveal>

          {/* Meios fixos */}
          <Reveal delay={100} variant="scale" className="lg:col-span-7">
            <article className="flex h-full flex-col overflow-hidden rounded-[32px] bg-neutral-100">
              <div className="p-8 sm:p-10">
                <h3 className={H3}>Meios fixos e depreciação</h3>
                <p className="mt-3 max-w-[480px] text-[17px] leading-relaxed text-neutral-600">Assinala possíveis activos e, depois da sua decisão, prepara o mapa de depreciação.</p>
              </div>
              <div className="mt-auto pb-8 pl-8 sm:pb-10 sm:pl-10">
                <div className="overflow-hidden rounded-l-[18px] shadow-[0_20px_50px_-20px_rgba(14,14,16,0.25)]">
                  <Image
                    src={activosImg}
                    alt="Mapa de meios fixos com os activos aprovados"
                    sizes="(min-width: 1024px) 900px, 130vw"
                    className="block h-auto w-[130%] max-w-none"
                  />
                </div>
              </div>
            </article>
          </Reveal>

          {SMALL_FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 90} className="lg:col-span-4">
              <article className="h-full rounded-[32px] bg-neutral-100 p-8 sm:p-10">
                <span className="grid size-12 place-items-center rounded-full bg-white text-brand-600">
                  <HugeiconsIcon icon={f.icon} size={26} />
                </span>
                <h3 className={cn(H3_SMALL, "mt-8")}>{f.title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed text-neutral-600">{f.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

function ReviewShowcase() {
  return (
    <section className="px-3 py-12 sm:px-4">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-[#a9c9e4] pt-16 sm:rounded-[40px] sm:pt-24">
        <Sky />
        <Container className="relative text-center">
          <Reveal>
            <h2 className={cn(H2, "mx-auto max-w-[760px] text-balance")}>Rever uma factura demora segundos</h2>
            <p className="mx-auto mt-5 max-w-[560px] text-[17px] leading-relaxed text-night/75 sm:text-[18px]">Ao abrir uma linha do mapa, tem tudo lado a lado:</p>
            <ul className="mx-auto mt-8 grid max-w-[980px] gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
              {REVIEW_POINTS.map((p) => (
                <li key={p} className="flex gap-2.5 rounded-[14px] bg-white/50 p-4 text-[15px] leading-snug text-night">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} size={20} className="shrink-0 text-brand-600" />
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
        <Reveal delay={150} variant="scale" className="relative mt-14 sm:mt-16">
          <Container>
            <div className="mx-auto aspect-[1.1] max-w-[1080px] overflow-hidden rounded-t-[14px] bg-[#0b0b0d] shadow-[0_30px_80px_-20px_rgba(20,50,80,0.45)] sm:aspect-[1.6] sm:rounded-t-[18px]">
              <Image
                src={revisaoImg}
                alt="Ecrã de revisão com a factura, os campos lidos e a classificação sugerida"
                sizes="(min-width: 1144px) 1080px, (min-width: 640px) 100vw, 150vw"
                className="block h-full w-full object-cover object-left-top"
              />
            </div>
          </Container>
        </Reveal>
        <Hill />
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section id="testemunhos" className="scroll-mt-24 pt-4 pb-24">
      <Container>
        <Reveal className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <h2 className={H2}>O que dizem os contabilistas</h2>
          <p className={cn(LEAD, "max-w-[520px] lg:justify-self-end")}>A opinião de quem fecha contas todos os meses sobre a ideia do MIURA.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          {TESTIMONIALS.map((t, i) => {
            const featured = i === 0;
            return (
              <Reveal key={t.quote} delay={i * 90}>
                <figure className={cn("flex h-full flex-col rounded-[24px] p-7 sm:p-8", featured ? "bg-brand-600 text-white" : "bg-neutral-100")}>
                  <div className="flex items-center justify-between">
                    <HugeiconsIcon icon={QuoteUpIcon} size={30} className={featured ? "text-white/70" : "text-brand-600"} />
                    {t.example && (
                      <span className={cn("rounded-[8px] px-2.5 py-1 text-[13px] font-medium", featured ? "bg-white/15" : "bg-white text-neutral-600")}>Exemplo</span>
                    )}
                  </div>
                  <blockquote className={cn(SERIF, "mt-8 text-[23px] leading-[1.3] tracking-[-0.01em] sm:text-[25px]")}>{t.quote}</blockquote>
                  <figcaption className="mt-auto flex items-center gap-3 pt-10">
                    <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", featured ? "bg-white/15" : "bg-white text-neutral-500")}>
                      <HugeiconsIcon icon={UserIcon} size={21} />
                    </span>
                    <span className="text-[15px] leading-snug">
                      <span className="block font-semibold">{t.name}</span>
                      <span className={featured ? "text-white/75" : "text-neutral-600"}>{t.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

function Principles() {
  return (
    <section id="principios" className="scroll-mt-24 py-24">
      <Container>
        <Reveal className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <h2 className={H2}>Construído para merecer a sua confiança</h2>
          <p className={cn(LEAD, "max-w-[520px] lg:justify-self-end")}>
            A IA lê e sugere. As somas, o IVA e as verificações são feitos em código, e a última palavra é sempre sua.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((p, i) => (
            <Reveal key={p.title} delay={i * 90}>
              <article className="flex h-full flex-col rounded-[24px] bg-neutral-100 p-6">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-full bg-white text-brand-600">
                    <HugeiconsIcon icon={p.icon} size={22} />
                  </span>
                  <span className="text-[15px] font-semibold text-neutral-400 tabular-nums">0{i + 1}</span>
                </div>
                <h3 className={cn(H3_SMALL, "mt-8")}>{p.title}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-neutral-600">{p.text}</p>
                <div className="mt-auto pt-8">
                  <div className="rounded-[14px] bg-white p-4">{PRINCIPLE_PROOF[i]}</div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/** Pequenos excertos do produto que mostram cada princípio a funcionar. */
const PRINCIPLE_PROOF: React.ReactNode[] = [
  <ul key="decide" className="space-y-2 text-[13px]">
    {(
      [
        ["pendente", "Sugestão"],
        ["revisto", "Por si"],
        ["aprovado", "Por si"],
      ] as const
    ).map(([state, label]) => (
      <li key={state} className="flex items-center justify-between gap-2">
        <span className="truncate text-neutral-600">{label}</span>
        <ReviewPill state={state} />
      </li>
    ))}
  </ul>,
  <div key="falta">
    <div className="flex items-center justify-between text-[13px]">
      <span className="font-medium text-neutral-700">Data da operação</span>
      <span className="rounded-[6px] bg-amber-50 px-1.5 py-0.5 text-[12px] font-medium text-amber-700">em falta</span>
    </div>
    <div className="mt-2 rounded-[10px] border border-neutral-200 px-3 py-2 text-[14px] text-neutral-400">Não identificada</div>
  </div>,
  <div key="zona" className="text-[13px]">
    <div className="flex items-center justify-between font-serif">
      <span className="font-semibold text-neutral-700">Total AOA</span>
      <span className="rounded-[4px] bg-amber-50 px-1.5 py-0.5 font-semibold text-night ring-1 ring-amber-400">92 000,00</span>
    </div>
    <p className="mt-2.5 text-neutral-500">Lido na FR 2026/5521, pág. 3 · confiança 97%</p>
  </div>,
  <ul key="isolados" className="space-y-2 text-[14px]">
    <li className="flex items-center justify-between gap-2">
      <span className="truncate font-medium text-night">Kianda Comércio, Lda</span>
      <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} className="shrink-0 text-emerald-600" />
    </li>
    <li className="flex items-center justify-between gap-2">
      <span className="truncate text-neutral-400">Empresa sem acesso</span>
      <HugeiconsIcon icon={LockIcon} size={18} className="shrink-0 text-neutral-400" />
    </li>
  </ul>,
];

function Pricing() {
  return (
    <section id="precos" className="scroll-mt-24 px-3 py-12 sm:px-4">
      <div className="rounded-[28px] bg-neutral-100 py-16 sm:rounded-[40px] sm:py-24">
        <Container>
          <Reveal className="mx-auto max-w-[760px] text-center">
            <h2 className={H2}>Preços simples, em kwanzas</h2>
            <p className={cn(LEAD, "mx-auto mt-5 max-w-[560px]")}>Escolha o plano pelo número de empresas que acompanha. Pode mudar quando quiser.</p>
          </Reveal>
          <div className="mx-auto mt-14 grid max-w-[560px] items-stretch gap-5 lg:max-w-none lg:grid-cols-3 lg:gap-3">
            {PLANS.map((p, i) => (
              <Reveal key={p.name} delay={i * 100} className="flex">
                <div className={cn("flex w-full flex-col", p.featured ? "rounded-[26px] bg-brand-600 p-[3px] pt-0" : "lg:pt-9")}>
                  {p.featured && <p className="flex h-9 items-center justify-center text-[13px] font-semibold text-white">Recomendado</p>}
                  <article className="flex flex-1 flex-col rounded-[24px] bg-white p-7 shadow-[0_1px_2px_rgba(14,14,16,0.05)] ring-1 ring-neutral-200/70">
                    <span className={cn("grid size-12 place-items-center rounded-[14px]", p.featured ? "bg-brand-50 text-brand-600" : "bg-neutral-100 text-night")}>
                      <HugeiconsIcon icon={p.icon} size={24} />
                    </span>
                    <h3 className={cn(H3_SMALL, "mt-6")}>{p.name}</h3>
                    <p className="mt-1 min-h-[2.75rem] text-[15px] leading-snug text-neutral-500">{p.text}</p>
                    <div className="mt-4 flex min-h-11 flex-wrap items-end gap-x-2.5 gap-y-2">
                      <span className={cn("leading-none font-semibold tracking-[-0.03em] tabular-nums", p.period ? "text-[34px]" : "text-[28px]")}>{p.price}</span>
                      {p.period && <span className="pb-1 text-[14px] text-neutral-500">{p.period}</span>}
                      <span className="mb-1 inline-flex items-center gap-1 rounded-[7px] bg-night px-2 py-1 text-[12px] font-medium text-white">
                        <HugeiconsIcon icon={Building03Icon} size={13} />
                        {p.badge}
                      </span>
                    </div>
                    <div className="mt-7 border-t border-neutral-200 pt-6">
                      {p.includes && <p className="mb-3.5 text-[15px] font-semibold">{p.includes}</p>}
                      <ul className="space-y-3">
                        {p.features.map((f) => (
                          <li key={f} className="flex gap-2.5 text-[15px] leading-snug text-neutral-700">
                            <HugeiconsIcon icon={CheckmarkSquare02Icon} size={20} className={cn("shrink-0", p.featured ? "text-brand-600" : "text-night")} />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="min-h-10 flex-1" />
                    <Link
                      href={p.href}
                      className={cn(
                        "inline-flex h-12 items-center justify-center gap-1.5 rounded-[12px] text-[15px] font-semibold transition-colors",
                        p.featured ? "bg-brand-600 text-white hover:bg-brand-700" : "bg-neutral-100 text-night hover:bg-neutral-200",
                      )}
                    >
                      {p.cta}
                      <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
                    </Link>
                  </article>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section id="perguntas" className="scroll-mt-24 py-24">
      <Container className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <Reveal>
          <h2 className={H2}>Perguntas frequentes</h2>
          <p className={cn(LEAD, "mt-6 max-w-[420px]")}>Não encontra a resposta? Depois de criar a conta, fale connosco na página de ajuda.</p>
        </Reveal>
        <Reveal delay={100}>
          <Accordion type="single" collapsible defaultValue="q0">
            {FAQ.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`} className="border-neutral-200">
                <AccordionTrigger className="py-6 text-[17px] font-semibold hover:no-underline sm:text-[18px] **:data-[slot=accordion-trigger-icon]:size-5">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="pb-6 text-[16px] leading-relaxed text-neutral-600">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </Container>
    </section>
  );
}

const FOOTER_COLUMNS = [
  {
    title: "Produto",
    links: [
      { label: "Como funciona", href: "#como-funciona" },
      { label: "Funcionalidades", href: "#funcionalidades" },
      { label: "Princípios", href: "#principios" },
      { label: "Preços", href: "#precos" },
      { label: "Perguntas frequentes", href: "#perguntas" },
    ],
  },
  {
    title: "Funcionalidades",
    links: [
      { label: "Leitura de facturas", href: "#funcionalidades" },
      { label: "Validação em três estados", href: "#funcionalidades" },
      { label: "Classificação contabilística", href: "#funcionalidades" },
      { label: "Mapa de receitas e despesas", href: "#funcionalidades" },
      { label: "Meios fixos e depreciação", href: "#funcionalidades" },
      { label: "Balancete e saldos iniciais", href: "#funcionalidades" },
    ],
  },
  {
    title: "Conta",
    links: [
      { label: "Criar conta", href: "/entrar?modo=criar" },
      { label: "Entrar", href: "/entrar" },
      { label: "Ajuda", href: "/ajuda" },
    ],
  },
];

function SiteFooter() {
  return (
    <footer className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="relative overflow-hidden rounded-[32px] bg-brand-600 text-white">
        {/* Chamada final */}
        <Container className="relative py-20 sm:py-24">
          <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[640px]">
              <h2 className={cn(H2, "text-balance")}>
                Feche o próximo mês com menos digitação
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-white/80 sm:text-[18px]">Crie a conta, registe a primeira empresa e envie a pasta de documentos.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <PrimaryButton href="/entrar?modo=criar" inverse>
                Criar conta
                <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
              </PrimaryButton>
              <Link href="/entrar" className="inline-flex h-12 items-center rounded-[12px] bg-white/15 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/25">
                Já tenho conta
              </Link>
            </div>
          </Reveal>
        </Container>

        <Container className="relative">
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 border-t border-white/15 py-14 lg:grid-cols-[1.4fr_1fr_1.2fr_0.8fr]">
            <div className="col-span-2 lg:col-span-1">
              <Logo className="h-[32px] sm:h-[30px]" />
              <p className="mt-5 max-w-[320px] text-[16px] leading-relaxed text-white/75">
                Super Dados &amp; IA. Lê, valida e classifica as facturas, e prepara os mapas para o Primavera. O contabilista revê e aprova.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {["PGC angolano", "IVA 14%", "Excel (.xlsx)", "Kz"].map((t) => (
                  <li key={t} className="rounded-[8px] bg-white/10 px-2.5 py-1 text-[13px] font-medium text-white/90 ring-1 ring-white/15 ring-inset">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            {FOOTER_COLUMNS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <p className="text-[14px] font-semibold text-white/60">{c.title}</p>
                <ul className="mt-4 space-y-3">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      {l.href.startsWith("#") ? (
                        <a href={l.href} className="text-[15px] text-white/90 transition-colors hover:text-white hover:underline hover:underline-offset-4 sm:text-[16px]">
                          {l.label}
                        </a>
                      ) : (
                        <Link href={l.href} className="text-[15px] text-white/90 transition-colors hover:text-white hover:underline hover:underline-offset-4 sm:text-[16px]">
                          {l.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="flex flex-col gap-3 border-t border-white/15 py-8 text-[14px] text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 MIURA · Super Dados &amp; IA</p>
            <p>Feito para contabilistas angolanos</p>
          </div>
        </Container>

        {/* Marca grande, recortada no fundo */}
        <div aria-hidden className="pointer-events-none relative -mb-[4%] px-3 text-white/[0.07] sm:px-4">
          <Logo className="h-auto w-full" />
        </div>
      </div>
    </footer>
  );
}
