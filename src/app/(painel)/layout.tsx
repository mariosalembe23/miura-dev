import { EmpresaProvider } from "@/features/empresas/empresa-context";
import { StoreProvider } from "@/features/dados/store";
import { Shell } from "@/features/painel/shell";

export default function PainelLayout({ children }: LayoutProps<"/">) {
  return (
    <EmpresaProvider>
      <StoreProvider>
        <Shell>{children}</Shell>
      </StoreProvider>
    </EmpresaProvider>
  );
}
