"use client";

import Link from "next/link";
import { useEffect } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";

/** Erro inesperado numa página do painel. Os dados já guardados não se perdem. */
export default function PainelError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // TODO(Supabase): enviar para o serviço de registo de erros.
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-20 text-center">
      <span className="grid size-14 place-items-center rounded-[12px] bg-amber-50 text-amber-600">
        <HugeiconsIcon icon={Alert02Icon} size={26} />
      </span>
      <h1 className="mt-5 text-[26px] leading-tight font-semibold">Não foi possível abrir esta página</h1>
      <p className="mt-2 text-[15px] text-neutral-500">
        Aconteceu um erro inesperado. O trabalho já guardado não se perdeu. Tente de novo; se o erro continuar, fale com a equipa do MIURA.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button onClick={() => retry()}>Tentar de novo</Button>
        <Button asChild variant="outline">
          <Link href="/painel">Ir para o painel</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/ajuda">Pedir ajuda</Link>
        </Button>
      </div>
    </div>
  );
}
