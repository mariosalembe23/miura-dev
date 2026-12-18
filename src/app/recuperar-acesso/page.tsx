import type { Metadata } from "next";
import { FreshOnLeave } from "@/components/fresh-on-leave";
import { RecoverAccess } from "@/features/auth/recover-access";

export const metadata: Metadata = { title: "Recuperar acesso" };

export default function Page() {
  return (
    <FreshOnLeave>
      <RecoverAccess />
    </FreshOnLeave>
  );
}
