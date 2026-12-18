"use client";

import { useState } from "react";
import { pt } from "react-day-picker/locale";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

function toIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fromIso(iso: string): Date | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : undefined;
}

type Props = {
  id?: string;
  value: string;
  onChange: (iso: string) => void;
  placeholder?: string;
  invalid?: boolean;
  className?: string;
  /** ISO: datas anteriores ficam desactivadas */
  min?: string;
};

/** Selector de data shadcn (Popover + Calendar) que trabalha em ISO aaaa-mm-dd e mostra dd/mm/aaaa. */
export function DatePicker({ id, value, onChange, placeholder = "dd/mm/aaaa", invalid, min, className }: Props) {
  const [open, setOpen] = useState(false);
  const selected = fromIso(value);
  const minDate = min ? fromIso(min) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          keepIcons
          aria-invalid={invalid || undefined}
          className={cn(
            "h-11 w-full justify-between rounded-[10px] border-neutral-300 bg-surface px-3.5 text-[15px] font-normal hover:border-neutral-400 aria-invalid:border-red-500 aria-invalid:bg-red-50/40 data-[state=open]:border-brand-500 data-[state=open]:ring-4 data-[state=open]:ring-brand-500/15",
            !value && "text-neutral-400",
            className,
          )}
        >
          <span className={cn(value && "text-night tabular-nums")}>{value ? formatDate(value) : placeholder}</span>
          <HugeiconsIcon icon={Calendar03Icon} size={18} className="text-neutral-500" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <Calendar
          mode="single"
          locale={pt}
          selected={selected}
          defaultMonth={selected ?? minDate}
          captionLayout="dropdown"
          disabled={minDate ? { before: minDate } : undefined}
          onSelect={(d) => {
            if (d) onChange(toIso(d));
            setOpen(false);
          }}
          className="[--cell-size:--spacing(9)]"
        />
      </PopoverContent>
    </Popover>
  );
}
