"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Building03Icon,
  CreditCardIcon,
  CustomerSupportIcon,
  KeyboardIcon,
  Logout01Icon,
  Moon02Icon,
  Notification03Icon,
  Settings01Icon,
  UnfoldMoreIcon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { setTheme, useResolvedDark } from "@/components/theme";
import { openShortcuts } from "./shortcuts";
import { useSession } from "@/features/auth/session";

export function Initials({ className }: { className?: string }) {
  const { user } = useSession();
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-brand-600 font-medium text-white ${className ?? ""}`}>
      {initials}
    </span>
  );
}

const LINKS = [
  { href: "/conta/perfil", label: "O meu perfil", icon: UserIcon },
  { href: "/empresas", label: "Empresas", icon: Building03Icon },
  { href: "/conta/gabinete", label: "Gabinete e acessos", icon: UserGroupIcon },
  { href: "/conta/subscricao", label: "Subscrição e pagamentos", icon: CreditCardIcon },
  { href: "/conta/notificacoes", label: "Preferências de notificações", icon: Notification03Icon },
  { href: "/conta/definicoes", label: "Definições", icon: Settings01Icon },
];

/** Avatar na barra lateral: ao clicar abre as restantes opções da conta. */
export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const dark = useResolvedDark();
  const { user, signOut } = useSession();
  const router = useRouter();
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={compact ? `Conta de ${user.name}` : undefined}
        className={
          compact
            ? "cursor-pointer rounded-full outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20 data-[state=open]:ring-2 data-[state=open]:ring-brand-200"
            : "flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] p-1.5 text-left outline-none hover:bg-neutral-200/50 focus-visible:ring-4 focus-visible:ring-brand-500/20 data-[state=open]:bg-neutral-200/50"
        }
      >
        <Initials className="size-9 text-[13px]" />
        {!compact && (
          <>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[15px] font-medium">{user.name}</span>
              <span className="block truncate text-[13px] text-neutral-500">{user.role}</span>
            </span>
            <HugeiconsIcon icon={UnfoldMoreIcon} size={16} className="text-neutral-500" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" sideOffset={8} collisionPadding={12} className="w-[280px]">
        <div className="flex items-center gap-3 px-3 pt-2 pb-3">
          <Initials className="size-11 text-[15px]" />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium">{user.name}</p>
            <p className="truncate text-[13px] text-neutral-500">{user.email}</p>
            <span className="mt-1 inline-flex rounded-[6px] bg-neutral-100 px-1.5 py-0.5 text-[11px] text-neutral-600">{user.role}</span>
          </div>
        </div>
        <DropdownMenuSeparator />
        {LINKS.map((l) => (
          <DropdownMenuItem key={l.href} asChild>
            <Link href={l.href}>
              <HugeiconsIcon icon={l.icon} size={18} className="text-neutral-500" />
              {l.label}
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            setTheme(dark ? "light" : "dark");
          }}
        >
          <HugeiconsIcon icon={Moon02Icon} size={18} className="text-neutral-500" />
          Modo escuro
          <Switch checked={dark} tabIndex={-1} aria-hidden="true" className="pointer-events-none ml-auto" />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => openShortcuts()}>
          <HugeiconsIcon icon={KeyboardIcon} size={18} className="text-neutral-500" />
          Atalhos de teclado
          <DropdownMenuShortcut>?</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/ajuda">
            <HugeiconsIcon icon={CustomerSupportIcon} size={18} className="text-neutral-500" />
            Ajuda e suporte
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-red-600 focus:text-red-600"
          onSelect={() => {
            signOut();
            toast.success("Sessão terminada");
            router.push("/entrar");
          }}
        >
          <HugeiconsIcon icon={Logout01Icon} size={18} />
          Terminar sessão
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
