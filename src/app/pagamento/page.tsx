import type { Metadata } from "next";
import { FreshOnLeave } from "@/components/fresh-on-leave";
import { Payment } from "@/features/pagamento/payment";

export const metadata: Metadata = { title: "Pagamento" };

export default function Page() {
  return (
    <FreshOnLeave>
      <Payment />
    </FreshOnLeave>
  );
}
