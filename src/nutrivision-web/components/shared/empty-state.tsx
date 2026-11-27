import { cn } from "@/lib/utils";

export type Illustration = "plate" | "chart" | "search" | "welcome";

/** Hình minh họa vẽ tay (nét mực run nhẹ), dùng biến màu theme nên hợp cả nền sáng lẫn tối. */
function Art({ kind }: { kind: Illustration }) {
  const common = { viewBox: "0 0 200 150", className: "h-32 w-44", fill: "none", "aria-hidden": true } as const;
  const ink = { stroke: "var(--ink-2)", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", filter: "url(#nv-wobble)" } as const;
  const defs = (
    <defs>
      <filter id="nv-wobble">
        <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3" />
        <feDisplacementMap in="SourceGraphic" scale="2.6" />
      </filter>
    </defs>
  );
  switch (kind) {
    case "chart":
      return (
        <svg {...common}>
          {defs}
          <rect x="40" y="18" width="122" height="106" rx="6" fill="var(--sheet)" {...ink} />
          <path d="M58 106h88M58 106V34" {...ink} />
          <rect x="66" y="78" width="14" height="28" fill="var(--sticky-green)" {...ink} />
          <rect x="88" y="60" width="14" height="46" fill="var(--sticky)" {...ink} />
          <rect x="110" y="84" width="14" height="22" fill="var(--sticky-green)" {...ink} />
          <rect x="132" y="48" width="14" height="58" fill="var(--sticky-pink)" {...ink} />
          <path d="M64 62l24-16 22 12 32-22" stroke="var(--ptit)" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="4 6" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          {defs}
          <circle cx="90" cy="64" r="38" fill="var(--sheet)" {...ink} />
          <circle cx="90" cy="64" r="26" fill="var(--sticky-blue)" opacity=".8" />
          <path d="M118 92l28 28" {...ink} strokeWidth="9" />
          <path d="M78 58q12-12 24 0" stroke="var(--leaf)" strokeWidth="3" strokeLinecap="round" />
          <path d="M156 28l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="var(--star)" />
        </svg>
      );
    case "welcome":
      return (
        <svg {...common}>
          {defs}
          <path d="M52 40h96v70H52z" fill="var(--sheet)" {...ink} />
          <path d="M80 40l8-14h24l8 14" fill="var(--paper-2)" {...ink} />
          <circle cx="100" cy="75" r="22" fill="var(--sticky-green)" {...ink} />
          <circle cx="100" cy="75" r="11" fill="var(--sheet)" {...ink} />
          <path d="M162 30l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="var(--star)" />
          <circle cx="136" cy="52" r="4" fill="var(--ptit)" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          {defs}
          <ellipse cx="100" cy="78" rx="54" ry="44" fill="var(--sheet)" {...ink} />
          <ellipse cx="100" cy="78" rx="34" ry="27" fill="var(--sticky)" opacity=".7" {...ink} />
          <path d="M34 30v24M41 30v24M48 30v24M41 54v46" {...ink} />
          <path d="M166 30c-7 9-8 23-2 34v36" {...ink} />
          <path d="M92 72q8-8 16 0" stroke="var(--leaf)" strokeWidth="3" strokeLinecap="round" />
          <path d="M150 18l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="var(--star)" />
        </svg>
      );
  }
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  illustration = "plate",
  className,
}: {
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  illustration?: Illustration;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-wobble border-2 border-dashed border-rule bg-sheet/70 px-6 py-12 text-center", className)}>
      <div className="animate-float">{icon ?? <Art kind={illustration} />}</div>
      <h3 className="h-card mt-4 text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-pencil">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
