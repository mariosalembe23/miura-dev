import Image from "next/image";
import { cn } from "@/lib/utils";
import ceuImg from "./images/ceu.jpg";
import relvaImg from "./images/relva.webp";

/**
 * Céu atrás e colina de relva à frente do que estiver na secção (que tem de ser `relative isolate`).
 * Fotografias CC0 (Wikimedia Commons): "Verdant hill by a forest", de Ashim D'Silva,
 * e "Backdrop - Autumn Field - 24", de Sergej Majboroda (Poly Haven), recortadas e tratadas.
 */
export function Sky({ priority }: { priority?: boolean }) {
  return <Image src={ceuImg} alt="" fill priority={priority} sizes="100vw" className="-z-10 object-cover" />;
}

export function Hill({ priority, className }: { priority?: boolean; className?: string }) {
  return (
    <Image
      src={relvaImg}
      alt=""
      priority={priority}
      sizes="(min-width: 900px) 100vw, 900px"
      className={cn(
        "pointer-events-none absolute bottom-[min(-1px,calc((1440px-100vw)*0.25))] left-1/2 h-auto w-full max-w-none min-w-[900px] -translate-x-1/2",
        className,
      )}
    />
  );
}
