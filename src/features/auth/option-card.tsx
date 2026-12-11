import { RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

type Props = { id: string; value: string; checked: boolean; invalid?: boolean; label: string; text: string; end?: React.ReactNode };

/** Opção em cartão; usar dentro de um `RadioGroup`. */
export function OptionCard({ id, value, checked, invalid, label, text, end }: Props) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-center gap-3.5 rounded-[12px] border px-4 py-3.5 transition-colors",
        checked ? "border-brand-600 bg-brand-50" : invalid ? "border-red-400" : "border-neutral-300 hover:border-neutral-400",
      )}
    >
      <RadioGroupItem id={id} value={value} aria-invalid={invalid || undefined} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-night">{label}</span>
        <span className="block text-[14px] text-neutral-500">{text}</span>
      </span>
      {end}
    </label>
  );
}
