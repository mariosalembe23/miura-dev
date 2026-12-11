import { ForceLight } from "@/components/theme";
import { heroFont } from "@/features/site/font";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div data-site className={`${heroFont.variable} min-h-full bg-white text-night`}>
      <ForceLight />
      {children}
    </div>
  );
}
