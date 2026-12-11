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
  PackageIcon,
} from "@hugeicons/core-free-icons";

type IconSvg = typeof Home01Icon;

export type NavItem = { label: string; href: string; icon: IconSvg; badge?: "review" };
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
      { label: "Receitas e despesas", href: "/mapas/receitas-despesas", icon: Invoice03Icon },
      { label: "Meios fixos", href: "/mapas/meios-fixos", icon: PackageIcon },
      { label: "Exportação", href: "/exportacao", icon: Download04Icon },
    ],
  },
  {
    title: "Configuração da empresa",
    items: [
      { label: "Empresas", href: "/empresas", icon: Building03Icon },
      { label: "Plano de contas", href: "/contabilidade/plano-contas", icon: BookOpen01Icon },
      { label: "Diários", href: "/contabilidade/diarios", icon: Note01Icon },
      { label: "Balancete", href: "/balancete", icon: BalanceScaleIcon },
    ],
  },
];

export const NAV_ITEMS = NAV_SECTIONS.flatMap((s) => s.items.map((i) => ({ ...i, section: s.title })));

/** Item activo: a correspondência exacta ou o prefixo mais longo. */
export function activeHref(pathname: string): string {
  const matches = NAV_ITEMS.filter((i) => (pathname === i.href || pathname.startsWith(`${i.href}/`)));
  return matches.sort((a, b) => b.href.length - a.href.length)[0]?.href ?? "";
}

/** Páginas da conta (menu do avatar), fora da barra lateral. */
export const ACCOUNT_PAGES: Record<string, string> = {
  "/conta/perfil": "O meu perfil",
  "/conta/gabinete": "Gabinete e acessos",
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
