import { Newsreader } from "next/font/google";
import { ForceLight } from "@/components/theme";

/** Serifada dos títulos do site público. */
const hero = Newsreader({ variable: "--font-hero", subsets: ["latin"], axes: ["opsz"] });

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div data-site className={`${hero.variable} min-h-full bg-white text-night`}>
      <ForceLight />
      {children}
    </div>
  );
}
