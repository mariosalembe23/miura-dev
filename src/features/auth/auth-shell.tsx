import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ForceLight } from "@/components/theme";
import { heroFont } from "@/features/site/font";
import painelImg from "@/features/site/images/painel-escuro.png";
import { Hill, Sky } from "@/features/site/scenery";
import { cn } from "@/lib/utils";

export const AUTH_TITLE = "font-[family-name:var(--font-hero)] text-[34px] leading-[1.08] font-medium tracking-[-0.025em] text-balance outline-none sm:text-[40px]";

/** Altura dos campos e botões nos ecrãs de conta, maiores do que dentro da aplicação. */
export const AUTH_FIELD = "h-14 px-4 text-[16px]";

const PITCH = { title: "Das facturas ao Primavera, sem digitar", text: "O MIURA lê, valida e classifica. Você revê, corrige e aprova." };

/** Último ecrã do registo; repete-se no início do pagamento para a passagem ser contínua. */
export const LAST_PITCH = { title: "Tudo pronto para começar a trabalhar", text: "Só falta escolher o plano e a forma de pagamento." };

type Props = {
  aside: React.ReactNode;
  pitch?: { title: string; text: string };
  /** O lado direito sai de cena e o formulário desliza para o centro (pagamento). */
  centered?: boolean;
  children: React.ReactNode;
};

/** Moldura da entrada e da criação de conta: formulário à esquerda, cenário do site à direita. */
export function AuthShell({ aside, pitch = PITCH, centered = false, children }: Props) {
  return (
    <div className={cn(heroFont.variable, "relative flex min-h-dvh overflow-x-clip bg-white text-night lg:h-dvh")}>
      <ForceLight />
      <main className="flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
        <header className="flex items-center justify-between gap-4 px-5 py-5 sm:px-10">
          <Link href="/" aria-label="MIURA, página inicial">
            <Logo className="h-[24px] text-night" />
          </Link>
          <div className="flex items-center gap-2 text-[16px] text-neutral-500">
            {aside}
          </div>
        </header>
        <div className="flex flex-1 justify-center px-5 pt-10 pb-14 sm:px-10 lg:items-center lg:py-16">
          <div className={cn("w-full", centered ? "shell-center max-w-[640px]" : "max-w-[460px]")}>{children}</div>
        </div>
      </main>

      <aside
        aria-hidden={centered || undefined}
        className={cn("isolate hidden overflow-hidden bg-[#a9c9e4] text-[#0e0e10] lg:block", centered ? "shell-leave absolute inset-y-0 right-0 w-1/2" : "relative flex-1")}
      >
        <Sky priority />
        <div key={pitch.title} className={cn("px-10 text-center", !centered && "intro", "pt-[clamp(2.5rem,8vh,5.5rem)]")}>
          <p className="mx-auto min-h-[2lh] max-w-[560px] font-[family-name:var(--font-hero)] text-[44px] leading-[1.02] font-medium tracking-[-0.035em] text-balance xl:text-[56px]">
            {pitch.title}
          </p>
          <p className="mx-auto mt-4 max-w-[480px] text-[16px] leading-relaxed text-balance opacity-75">{pitch.text}</p>
        </div>
        <div className="mt-[clamp(1.75rem,5vh,3.5rem)] ml-[9%] w-[1000px] overflow-hidden rounded-tl-[16px] bg-[#0b0b0d] shadow-[0_30px_80px_-20px_rgba(20,50,80,0.5)]">
          <Image src={painelImg} alt="Painel de trabalho do MIURA em modo escuro" priority sizes="1000px" className="block h-auto w-full" />
        </div>
        <Hill priority className="-bottom-px" />
      </aside>
    </div>
  );
}
