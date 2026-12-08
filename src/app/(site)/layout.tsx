import { ForceLight } from "@/components/theme";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div data-site className="min-h-full bg-white text-night">
      <ForceLight />
      {children}
    </div>
  );
}
