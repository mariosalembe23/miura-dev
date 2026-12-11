import type { Metadata } from "next";
import { FreshOnLeave } from "@/components/fresh-on-leave";
import { Onboarding } from "@/features/auth/onboarding";

export const metadata: Metadata = { title: "Criar conta" };

export default function Page() {
  return (
    <FreshOnLeave>
      <Onboarding />
    </FreshOnLeave>
  );
}
