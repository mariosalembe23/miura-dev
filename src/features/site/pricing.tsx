"use client";

import Link from "next/link";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Building03Icon, CheckmarkSquare02Icon } from "@hugeicons/core-free-icons";
import { BillingToggle } from "@/features/pagamento/billing-toggle";
import { annualSaving, PER, planPrice, PLANS, signUpHref, type Billing } from "@/features/pagamento/plans";
import { formatAmount } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Reveal } from "./motion";
import { H3_SMALL } from "./type";

export function PricingPlans() {
  const [billing, setBilling] = useState<Billing>("mensal");
  return (
    <>
      <Reveal className="mt-9 flex justify-center">
        <BillingToggle value={billing} onChange={setBilling} className="w-full max-w-[380px]" />
      </Reveal>
      <div className="mx-auto mt-10 grid max-w-[560px] items-stretch gap-5 lg:max-w-none lg:grid-cols-3 lg:gap-3">
        {PLANS.map((p, i) => {
          const price = planPrice(p, billing);
          return (
            <Reveal key={p.id} delay={i * 100} className="flex">
              <div className={cn("flex w-full flex-col", p.featured ? "rounded-[26px] bg-brand-600 p-[3px] pt-0" : "lg:pt-9")}>
                {p.featured && <p className="flex h-9 items-center justify-center text-[13px] font-semibold text-white">Recomendado</p>}
                <article className="flex flex-1 flex-col rounded-[24px] bg-white p-7 shadow-[0_1px_2px_rgba(14,14,16,0.05)] ring-1 ring-neutral-200/70">
                  <span className={cn("grid size-12 place-items-center rounded-[14px]", p.featured ? "bg-brand-50 text-brand-600" : "bg-neutral-100 text-night")}>
                    <HugeiconsIcon icon={p.icon} size={24} />
                  </span>
                  <h3 className={cn(H3_SMALL, "mt-6")}>{p.name}</h3>
                  <p className="mt-1 min-h-[2.75rem] text-[15px] leading-snug text-neutral-500">{p.text}</p>
                  <div className="mt-4 flex min-h-11 flex-wrap items-end gap-x-2.5 gap-y-2">
                    <span key={price} className={cn("intro leading-none font-semibold tracking-[-0.03em] tabular-nums", price ? "text-[34px]" : "text-[28px]")}>
                      {price ? formatAmount(price) : "Sob consulta"}
                    </span>
                    {price && <span className="pb-1 text-[14px] text-neutral-500">{PER[billing]}</span>}
                    <span className="mb-1 inline-flex items-center gap-1 rounded-[7px] bg-night px-2 py-1 text-[12px] font-medium text-white">
                      <HugeiconsIcon icon={Building03Icon} size={13} />
                      {p.badge}
                    </span>
                  </div>
                  <p className="mt-2 min-h-[1.4rem] text-[14px] text-neutral-500">
                    {price === null ? "Preço combinado consigo" : billing === "anual" ? `Poupa ${formatAmount(annualSaving(p))} Kz por ano` : "Pago mês a mês"}
                  </p>
                  <div className="mt-6 border-t border-neutral-200 pt-6">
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
                    href={signUpHref({ plan: p.id, billing })}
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
          );
        })}
      </div>
    </>
  );
}
