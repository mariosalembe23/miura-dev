import {
  BalanceScaleIcon,
  BookOpen01Icon,
  Building03Icon,
  CheckListIcon,
  Download04Icon,
  File02Icon,
  FileUploadIcon,
  Home01Icon,
  Invoice03Icon,
  Note01Icon,
  Analytics01Icon,
  Legal01Icon,
} from "@hugeicons/core-free-icons";

type IconSvg = typeof Home01Icon;

/** `match`: prefixos extra que também activam o item (ex.: todos os mapas). */
export type NavItem = { label: string; href: string; icon: IconSvg; badge?: "review"; match?: string[] };
export type NavSection = { title: string; items: NavItem[] };

/** A ordem das secções segue o trabalho do contabilista: carregar, rever, exportar. */
export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Início",
    items: [{ label: "Painel", href: "/painel", icon: Home01Icon }],
  },
  {
    title: "Trabalho do mês",
    items: [
      { label: "Carregar documentos", href: "/documentos/carregar", icon: FileUploadIcon },
      { label: "Revisão", href: "/revisao", icon: CheckListIcon, badge: "review" },
      { label: "Todos os documentos", href: "/documentos", icon: File02Icon },
    ],
  },
  {
    title: "Resultados",
    items: [
      { label: "Mapas", href: "/mapas/fornecedores", icon: Invoice03Icon, match: ["/mapas"] },
      { label: "Demonstrações financeiras", href: "/demonstracoes/balancete", icon: Analytics01Icon, match: ["/demonstracoes"] },
      { label: "Exportação", href: "/exportacao", icon: Download04Icon },
    ],
  },
  {
    title: "Configuração da empresa",
    items: [
      { label: "Empresas", href: "/empresas", icon: Building03Icon },
      { label: "Plano de contas", href: "/contabilidade/plano-contas", icon: BookOpen01Icon },
      { label: "Diários e documentos", href: "/contabilidade/diarios", icon: Note01Icon },
      { label: "Balancete inicial", href: "/balancete", icon: BalanceScaleIcon },
      { label: "Enquadramento fiscal", href: "/contabilidade/enquadramento-fiscal", icon: Legal01Icon },
    ],
  },
];

export const NAV_ITEMS = NAV_SECTIONS.flatMap((s) => s.items.map((i) => ({ ...i, section: s.title })));

const covers = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

/** Item activo: a correspondência exacta ou o prefixo mais longo (incluindo os de `match`). */
export function activeHref(pathname: string): string {
  let best = { href: "", length: -1 };
  for (const i of NAV_ITEMS) {
    for (const prefix of [i.href, ...(i.match ?? [])]) {
      if (covers(pathname, prefix) && prefix.length > best.length) best = { href: i.href, length: prefix.length };
    }
  }
  return best.href;
}

/** Páginas da conta (menu do avatar), fora da barra lateral. */
export const ACCOUNT_PAGES: Record<string, string> = {
  "/conta/perfil": "O meu perfil",
  "/conta/gabinete": "Gabinete e acessos",
  "/conta/subscricao": "Subscrição e pagamentos",
  "/conta/notificacoes": "Notificações",
  "/conta/definicoes": "Definições",
  "/ajuda": "Ajuda e suporte",
};

/** Caminho no topo: secção / página. */
export function breadcrumbFor(pathname: string): { section: string; page: string } {
  if (ACCOUNT_PAGES[pathname]) return { section: "Conta", page: ACCOUNT_PAGES[pathname] };
  const item = NAV_ITEMS.find((i) => i.href === activeHref(pathname)) ?? NAV_ITEMS[0];
  return { section: item.section, page: item.label };
}
