import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-app px-6">
      <div className="flex max-w-md flex-col items-center text-center">
        <Logo className="h-7 text-night" />
        <p className="mt-10 text-[15px] font-medium text-brand-700 tabular-nums">404</p>
        <h1 className="mt-2 text-[30px] leading-tight font-semibold">Página não encontrada</h1>
        <p className="mt-2 text-[15px] text-neutral-500">O endereço pode estar errado ou a página mudou de sítio.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/painel">Ir para o painel</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Página inicial</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
