import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { THEME_SCRIPT } from "@/components/theme";
import { SessionProvider } from "@/features/auth/session";
import { EmpresaProvider } from "@/features/empresas/empresa-context";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "MIURA", template: "%s · MIURA" },
  description: "IA para contabilidade angolana",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-AO" className={`${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full">
        {/* Na raiz para a conta e a empresa criadas em /criar-conta chegarem ao painel. */}
        <SessionProvider>
          <EmpresaProvider>
            <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
          </EmpresaProvider>
        </SessionProvider>
        <Toaster />
      </body>
    </html>
  );
}
