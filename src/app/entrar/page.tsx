import type { Metadata } from "next";
import { FreshOnLeave } from "@/components/fresh-on-leave";
import { SignIn } from "@/features/auth/sign-in";

export const metadata: Metadata = { title: "Entrar" };

export default function Page() {
  return (
    <FreshOnLeave>
      <SignIn />
    </FreshOnLeave>
  );
}
