/** Enquanto a página do painel carrega: o esqueleto do cabeçalho e de um grupo com tabela. */
export default function Loading() {
  const bar = "animate-pulse rounded-[8px] bg-neutral-100";
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">A carregar…</span>
      <div className="space-y-3">
        <div className={`${bar} h-10 w-72`} />
        <div className={`${bar} h-5 w-full max-w-xl`} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-[16px] border border-neutral-200 bg-neutral-50 p-1.5">
            <div className="space-y-3 rounded-[12px] border border-neutral-200 bg-surface p-4">
              <div className={`${bar} h-4 w-24`} />
              <div className={`${bar} h-8 w-20`} />
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-[16px] border border-neutral-200 bg-neutral-50 p-1.5">
        <div className="space-y-px overflow-hidden rounded-[12px] border border-neutral-200 bg-surface">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4 px-4 py-4">
              <div className={`${bar} h-4 w-24`} />
              <div className={`${bar} h-4 flex-1`} />
              <div className={`${bar} h-4 w-28`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
