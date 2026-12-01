"use client";

import { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDate, parseDateOnly, toDateInput, todayStr } from "@/lib/date";
import { cn } from "@/lib/utils";

const WEEK_HEAD = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const MONTHS = Array.from({ length: 12 }, (_, i) => `Tháng ${i + 1}`);

export interface DatePickerProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

function monthMatrix(year: number, month: number): { iso: string; day: number; inMonth: boolean }[] {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // T2 = 0 ... CN = 6
  const start = new Date(year, month, 1 - startOffset);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return {
      iso: toDateInput(d),
      day: d.getDate(),
      inMonth: d.getMonth() === month,
    };
  });
}

/** Bộ chọn ngày tiếng Việt (hiển thị dd/MM/yyyy, giá trị yyyy-MM-dd), hỗ trợ chọn nhanh tháng/năm. */
export function DatePicker({
  id,
  value,
  onChange,
  min,
  max,
  placeholder = "Chọn ngày",
  clearable = false,
  disabled = false,
  className,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
}: DatePickerProps) {
  const today = todayStr();
  const initialDate = useMemo(() => {
    if (value) return parseDateOnly(value);
    if (max && today > max) return parseDateOnly(max);
    return new Date();
  }, [value, max, today]);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => initialDate.getMonth());

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setViewYear(initialDate.getFullYear());
      setViewMonth(initialDate.getMonth());
    }
    setOpen(next);
  };

  const minYear = min ? parseDateOnly(min).getFullYear() : 1920;
  const maxYear = max ? parseDateOnly(max).getFullYear() : new Date().getFullYear() + 2;
  const years = useMemo(() => {
    const lo = Math.min(minYear, viewYear);
    const hi = Math.max(maxYear, viewYear);
    const list: number[] = [];
    for (let y = hi; y >= lo; y--) list.push(y);
    return list;
  }, [minYear, maxYear, viewYear]);

  const cells = useMemo(() => monthMatrix(viewYear, viewMonth), [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const pick = (iso: string) => {
    if ((min && iso < min) || (max && iso > max)) return;
    onChange(iso);
    setOpen(false);
  };

  const todayDisabled = Boolean((min && today < min) || (max && today > max));

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          data-invalid={ariaInvalid ? "true" : undefined}
          className={cn(
            "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-1 text-left text-sm shadow-xs transition-[color,box-shadow] outline-none",
            "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
            "data-[invalid=true]:border-destructive data-[invalid=true]:ring-destructive/20",
            "disabled:cursor-not-allowed disabled:opacity-50",
            !value && "text-muted-foreground",
            className,
          )}
        >
          <span className="truncate tabular-nums">{value ? formatDate(value) : placeholder}</span>
          <Calendar className="size-4 shrink-0 text-pencil" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[292px] rounded-xl border border-rule bg-sheet p-3 shadow-md">
        <div className="mb-2.5 flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Tháng trước"
            onClick={() => shiftMonth(-1)}
            className="size-7 shrink-0"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <select
            aria-label="Chọn tháng"
            value={viewMonth}
            onChange={(e) => setViewMonth(Number(e.target.value))}
            className="h-7 flex-1 rounded-md border border-rule bg-paper-2/60 px-1.5 text-xs font-semibold text-ink outline-none focus-visible:ring-2 focus-visible:ring-star"
          >
            {MONTHS.map((m, idx) => (
              <option key={m} value={idx}>
                {m}
              </option>
            ))}
          </select>
          <select
            aria-label="Chọn năm"
            value={viewYear}
            onChange={(e) => setViewYear(Number(e.target.value))}
            className="h-7 w-[76px] rounded-md border border-rule bg-paper-2/60 px-1.5 text-xs font-semibold tabular-nums text-ink outline-none focus-visible:ring-2 focus-visible:ring-star"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Tháng sau"
            onClick={() => shiftMonth(1)}
            className="size-7 shrink-0"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-0.5 text-center text-[11px] font-semibold text-pencil">
          {WEEK_HEAD.map((w) => (
            <span key={w} className="py-1">
              {w}
            </span>
          ))}
        </div>

        <div className="mt-0.5 grid grid-cols-7 gap-0.5">
          {cells.map((c) => {
            const outOfRange = Boolean((min && c.iso < min) || (max && c.iso > max));
            const selected = c.iso === value;
            const isToday = c.iso === today;
            return (
              <button
                key={c.iso}
                type="button"
                disabled={outOfRange}
                onClick={() => pick(c.iso)}
                className={cn(
                  "grid h-8 w-full place-items-center rounded-md text-xs tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-star",
                  selected
                    ? "bg-leaf-deep font-bold text-white"
                    : isToday
                      ? "border border-leaf-deep/50 font-semibold text-leaf-deep hover:bg-leaf-soft"
                      : c.inMonth
                        ? "text-ink hover:bg-paper-2"
                        : "text-pencil/55 hover:bg-paper-2/60",
                  outOfRange && "pointer-events-none opacity-30",
                )}
              >
                {c.day}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-rule pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={todayDisabled}
            onClick={() => pick(today)}
            className="h-7 px-2 text-xs text-leaf-deep"
          >
            Hôm nay
          </Button>
          {clearable && value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="h-7 px-2 text-xs text-pencil"
            >
              <X className="size-3.5" /> Xóa
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
