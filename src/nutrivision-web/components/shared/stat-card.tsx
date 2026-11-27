import { cn } from "@/lib/utils";

const TONES = {
  green: "bg-leaf-soft text-leaf-deep",
  orange: "bg-[#fdebd6] text-[#9a5512] dark:bg-orange/15 dark:text-[#f3b877]",
  yellow: "bg-star-soft text-warn",
  blue: "bg-water-soft text-info",
  purple: "bg-[#e3e7f8] text-violet dark:bg-purple/20",
  gray: "bg-paper-2 text-pencil",
} as const;

export type Tone = keyof typeof TONES;

export function StatCard({
  label,
  value,
  unit,
  hint,
  icon,
  tone = "green",
  badge,
  className,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: Tone;
  badge?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("paper-card p-4 sm:p-5", className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-ink-2">{label}</p>
        {icon && <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full [&_svg]:size-4.5", TONES[tone])}>{icon}</span>}
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="font-hand text-[34px] leading-none tabular-nums sm:text-[40px]">{value}</span>
        {unit && <span className="text-sm font-medium text-pencil">{unit}</span>}
        {badge && <span className="ml-auto">{badge}</span>}
      </div>
      {hint && <p className="mt-1.5 text-xs text-pencil">{hint}</p>}
    </div>
  );
}
