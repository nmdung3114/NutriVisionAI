"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fmt } from "@/lib/meal";
import { normalizeText } from "@/lib/nutrition";
import { cn } from "@/lib/utils";
import type { Food, Nutrition, UnitConversion } from "@/types/api";
import { rowGram, rowNeedsData, rowNutrition, type EditorRow } from "./editor-state";
import { ResolverPanel } from "./resolver-panel";

export function ComponentRow({
  row,
  units,
  error,
  flagged,
  autoOpenManual,
  index,
  onChange,
  onRemove,
  onPickFood,
  onManual,
}: {
  row: EditorRow;
  units: UnitConversion[];
  error?: string;
  flagged?: boolean;
  autoOpenManual?: boolean;
  index: number;
  onChange: (patch: Partial<EditorRow>) => void;
  onRemove: () => void;
  onPickFood: (f: Food) => void;
  onManual: (n: Nutrition) => void;
}) {
  const nut = rowNutrition(row, units);
  const needsData = rowNeedsData(row);
  const gram = rowGram(row, units);
  const names = new Set(units.map((u) => u.donVi));
  const options = [...units.map((u) => u.donVi)];
  for (const extra of [row.thamChieu?.donViChuan, row.donViTinh]) if (extra && !names.has(extra) && !options.some((o) => normalizeText(o) === normalizeText(extra))) options.push(extra);
  const selectedValue = options.find((o) => normalizeText(o) === normalizeText(row.donViTinh)) ?? row.donViTinh;
  const idBase = `row-${row.key}`;

  return (
    <li
      id={idBase}
      className={cn(
        "border-b border-dashed border-grid-strong px-1 py-2.5 transition-colors",
        needsData && !error && !flagged && "bg-ptit-soft/50",
        (error || flagged) && "rounded-lg bg-ptit-soft outline-2 -outline-offset-2 outline-ptit",
      )}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_38px] items-center gap-2 [grid-template-areas:'nm_nm_del'_'qty_unit_unit'_'nut_nut_nut'] md:grid-cols-[minmax(0,1.7fr)_86px_112px_minmax(0,1.5fr)_38px] md:gap-2.5 md:[grid-template-areas:'nm_qty_unit_nut_del']">
        <div className="min-w-0 [grid-area:nm]">
          <label htmlFor={`${idBase}-name`} className="sr-only">
            Tên thành phần {index + 1}
          </label>
          <Input
            id={`${idBase}-name`}
            value={row.tenThanhPhan}
            onChange={(e) => onChange({ tenThanhPhan: e.target.value })}
            maxLength={200}
            className="h-9 px-2.5 font-semibold"
            aria-invalid={!!error}
            aria-describedby={error ? `${idBase}-err` : undefined}
          />
          {row.thamChieu && !needsData && (
            <span className="mt-0.5 block truncate px-0.5 text-xs text-leaf-deep">
              Tham chiếu: {row.thamChieu.tenThucPham} · {fmt(row.thamChieu.caloTren100g)} kcal/100g
            </span>
          )}
          {row.nhapTay && <span className="serif-note mt-0.5 block px-0.5 text-xs">Dinh dưỡng nhập tay ({fmt(row.per100?.calo)} kcal/100g)</span>}
          {needsData && <span className="mt-0.5 block px-0.5 text-xs font-semibold text-ptit">⚠ chưa có dữ liệu dinh dưỡng</span>}
        </div>

        <div className="[grid-area:qty]">
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={row.khauPhan}
            onChange={(e) => onChange({ khauPhan: e.target.value })}
            className="h-9 px-2.5 text-right font-semibold tabular-nums"
            aria-label={`Khẩu phần của ${row.tenThanhPhan || `thành phần ${index + 1}`}`}
            aria-invalid={!!error}
          />
        </div>
        <div className="[grid-area:unit]">
          <Select value={selectedValue} onValueChange={(v) => onChange({ donViTinh: v })}>
            <SelectTrigger className="h-9 w-full" aria-label="Đơn vị tính">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((o) => (
                <SelectItem key={o} value={o}>
                  {o}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className={cn("text-[13px] leading-snug tabular-nums [grid-area:nut]", needsData && "text-pencil")} aria-live="polite">
          <b className="text-[15px]">{nut ? `${fmt(nut.calo)} kcal` : "–"}</b>
          {gram > 0 && <span className="text-pencil"> · {fmt(gram, 1)} g</span>}
          {nut && (
            <span className="block text-ink-2">
              Đạm {fmt(nut.chatDam, 1)} · TB {fmt(nut.tinhBot, 1)} · Béo {fmt(nut.chatBeo, 1)}
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onRemove}
          aria-label={`Xóa thành phần ${row.tenThanhPhan}`}
          className="size-9 rounded-[10px] text-pencil [grid-area:del] hover:bg-ptit-soft hover:text-ptit"
        >
          <Trash2 className="size-[18px]" />
        </Button>
      </div>

      {error && (
        <p id={`${idBase}-err`} role="alert" className="mt-2 px-1 text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      {needsData && (
        <ResolverPanel name={row.tenThanhPhan} initialMode={autoOpenManual ? "manual" : "idle"} onPickFood={onPickFood} onManual={onManual} onRemove={onRemove} />
      )}
    </li>
  );
}
