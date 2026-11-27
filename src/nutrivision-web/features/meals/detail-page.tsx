"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, CopyPlus, Loader2, Pencil, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { PageSkeleton } from "@/components/layout/app-shell";
import { ErrorState } from "@/components/shared/error-state";
import { SafeImage } from "@/components/shared/safe-image";
import { DonutLegend, MacroDonut, macroSlices } from "@/components/shared/macro-donut";
import { useMeal } from "@/hooks/use-api";
import { mealsApi } from "@/lib/api/meals";
import { errorMessage } from "@/lib/api/errors";
import { formatDate, formatDayMonth, formatTime, weekdayName } from "@/lib/date";
import { MACRO_COLORS, MEAL_TYPES, fmt, mealTypeLabel } from "@/lib/meal";
import { cn } from "@/lib/utils";
import { MealTypeBadge } from "@/components/shared/meal-type-badge";
import { dailyMacroTargets, percentOf } from "@/lib/nutrition";
import { MealEditor } from "./editor/meal-editor";
import { DeleteMealDialog } from "./delete-meal-dialog";
import { useRepeatMeal } from "./quick/use-repeat-meal";
import { normalizeConfidence } from "./editor/editor-state";
import type { Meal } from "@/types/api";
import { AiChip, NoteChip, NotebookHead, PAPER_DIALOG, PAPER_DIALOG_TITLE, PencilBar } from "./notebook-ui";

const mealTypeShort = (v: string) => (MEAL_TYPES.find((m) => m.value === v)?.short ?? "").toLowerCase();

const compKey = (c: { tenThanhPhan: string; khauPhan: number; donViTinh: string }) => `${c.tenThanhPhan}|${c.khauPhan}|${c.donViTinh}`;

function AiComparison({ meal }: { meal: Meal }) {
  const ai = meal.aiGoc!;
  const finalKeys = new Set(meal.thanhPhan.map(compKey));
  const aiKeys = new Set(ai.thanhPhan.map(compKey));
  const li = "border-b border-dashed border-grid-strong px-0.5 py-1.5 text-[14.5px] last:border-b-0";
  return (
    <section className="paper-card p-5 sm:p-6" aria-label="So sánh AI gốc và kết quả cuối">
      <h2 className="h-card mb-4">🔍 AI đoán gì, mình chốt gì?</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-wobble border-[1.5px] border-dashed border-ptit bg-sheet px-4 py-3.5">
          <h3 className="mb-2 font-hand text-xl leading-tight">AI nhận diện: {ai.tenMonAn || "(trống)"}</h3>
          <ul>
            {ai.thanhPhan.map((c, i) => (
              <li key={i} className={cn(li, !finalKeys.has(compKey(c)) && "text-ptit line-through decoration-2")}>
                {c.tenThanhPhan} – {fmt(c.khauPhan, 2)} {c.donViTinh}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative rounded-wobble border-[1.5px] border-leaf/35 bg-leaf-soft px-4 py-3.5">
          <span aria-hidden className="tape tape-green" />
          <h3 className="mb-2 font-hand text-xl leading-tight">Kết quả cuối: {meal.tenMonAn}</h3>
          <ul>
            {meal.thanhPhan.map((c, i) => {
              const changed = !aiKeys.has(compKey(c));
              return (
                <li key={i} className={cn(li, changed && "font-bold text-leaf-deep")}>
                  {c.tenThanhPhan} – {fmt(c.khauPhan, 2)} {c.donViTinh}
                  {changed && <span aria-hidden className="text-xs"> ✚</span>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className="serif-note mb-0 mt-4 text-sm">Mục đỏ gạch ngang: đã bị thay đổi/xóa · mục xanh: do bạn chỉnh sửa hoặc thêm.</p>
    </section>
  );
}

function MacroLine({ icon, label, value, target, color }: { icon: string; label: string; value: number; target: number; color: string }) {
  const pct = percentOf(value, target);
  return (
    <li className="grid gap-1 text-sm">
      <div className="flex flex-wrap justify-between gap-x-3">
        <span>
          {icon} {label}: <b>{pct}%</b> nhu cầu ngày
        </span>
        <span className="tabular-nums text-pencil">
          {fmt(value, 1)} / {fmt(target)} g
        </span>
      </div>
      <PencilBar value={pct} color={color} />
    </li>
  );
}

export function MealDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const qc = useQueryClient();
  const sp = useSearchParams();
  const { data: meal, error, isLoading, refetch } = useMeal(id);
  const [editing, setEditing] = useState(sp.get("edit") === "1");
  const [del, setDel] = useState(false);
  const [revertOpen, setRevertOpen] = useState(false);
  const repeat = useRepeatMeal();

  useEffect(() => {
    if (meal && !meal.daXacNhan) router.replace(`/meals/review/${meal.id}`);
  }, [meal, router]);

  const revert = useMutation({
    mutationFn: () => mealsApi.revert(id),
    onSuccess: (m) => {
      qc.setQueryData(["meal", id], m);
      for (const k of ["meals", "dashboard", "report"]) void qc.invalidateQueries({ queryKey: [k] });
      toast.success("Đã hoàn tác về kết quả AI gốc");
      setRevertOpen(false);
    },
    onError: (e) => {
      toast.error(errorMessage(e));
      setRevertOpen(false);
    },
  });

  if (isLoading) return <PageSkeleton />;
  if (error || !meal)
    return (
      <ErrorState
        error={error}
        onRetry={() => void refetch()}
        action={
          <Button asChild variant="outline">
            <Link href="/meals">Về lịch sử</Link>
          </Button>
        }
      />
    );
  if (!meal.daXacNhan) return <PageSkeleton />;

  const n = meal.tongDinhDuong;
  const macro = dailyMacroTargets(meal.mucTieuCalo);
  const conf = normalizeConfidence(meal.doTinCay);

  if (editing)
    return (
      <>
        <NotebookHead title="Chỉnh sửa" highlight="bữa ăn" note={`${mealTypeLabel(meal.loaiBuaAn)} · ${formatDate(meal.ngayAn)} · ${meal.tenMonAn}`} />
        <MealEditor mode="edit" meal={meal} onExit={() => setEditing(false)} />
      </>
    );

  const gramTotal = meal.thanhPhan.reduce((sum, c) => sum + (c.khoiLuongQuyDoiGram || 0), 0);
  const th = "whitespace-nowrap border-b-2 border-ink px-3 py-2.5 text-left font-hand text-base font-normal text-ink-2";
  const td = "border-b border-dashed border-rule px-3 py-2.5 align-middle";

  return (
    <div className="space-y-8">
      <Link href="/meals" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-ink">
        <ArrowLeft className="size-4" /> Nhật ký ăn uống
      </Link>
      <NotebookHead
        className="sm:items-start"
        title={meal.tenMonAn}
        meta={
          <>
            <MealTypeBadge loai={meal.loaiBuaAn} />
            <span className="serif-note text-sm tabular-nums">
              {weekdayName(meal.ngayAn)} {formatDate(meal.ngayAn)} · {formatTime(meal.thoiGianGhiNhan)}
            </span>
            {meal.taoTuAI && <AiChip>AI{conf !== null ? ` ${conf}%` : ""}</AiChip>}
            {meal.nguoiDungCoSua && <NoteChip tone="warn">✎ Đã chỉnh sửa</NoteChip>}
          </>
        }
        actions={
          <>
            {meal.aiGoc && (
              <Button variant="ghost" size="sm" onClick={() => setRevertOpen(true)}>
                <Undo2 /> Hoàn tác về AI gốc
              </Button>
            )}
            <Button variant="outline" size="sm" disabled={repeat.isPending} onClick={() => repeat.mutate({ id: meal.id })}>
              {repeat.isPending ? <Loader2 className="animate-spin" /> : <CopyPlus />} Ăn lại hôm nay
            </Button>
            <Button size="sm" onClick={() => setEditing(true)}>
              <Pencil /> Sửa
            </Button>
            <Button variant="secondary" size="sm" className="border-ptit/30 bg-ptit-soft text-ptit-deep hover:bg-ptit-soft/70" onClick={() => setDel(true)}>
              <Trash2 /> Xóa
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-7 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="relative mx-auto w-full max-w-[320px] px-1.5 pt-2.5 lg:max-w-none">
          <figure className="polaroid">
            <span aria-hidden className="tape" />
            <SafeImage src={meal.hinhAnhUrl} alt={meal.tenMonAn} fallbackLabel="bữa này chưa có ảnh" className="aspect-[4/3] w-full rounded-[2px]" />
            <figcaption>
              {mealTypeShort(meal.loaiBuaAn)} {formatDayMonth(meal.ngayAn)} · {formatTime(meal.thoiGianGhiNhan)}
            </figcaption>
          </figure>
          <div className="stamp stamp-sm absolute -bottom-3.5 -right-2 bg-sheet opacity-100 shadow-[0_0_0_4px_var(--sheet)]" aria-label="Bữa ăn đã được xác nhận">
            <span>
              đã<b>CHỐT</b>sổ tay
            </span>
          </div>
        </div>

        <section className="paper-card p-5 sm:p-6" aria-label="Năng lượng và cơ cấu dinh dưỡng">
          <div className="grid items-center gap-6 xl:grid-cols-[minmax(0,1fr)_220px]">
            <div className="min-w-0">
              <h2 className="h-card">🍚 Tổng năng lượng</h2>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-hand text-[48px] leading-none tabular-nums sm:text-[58px]">{fmt(n.calo)}</span>
                <span className="text-pencil">kcal</span>
              </div>
              <p className="mb-2 mt-1.5 text-sm">
                <span className="marker">
                  <b>{fmt(meal.phanTramNhuCauNgay, 1)}%</b> nhu cầu ngày
                </span>{" "}
                <span className="text-pencil">(mục tiêu {fmt(meal.mucTieuCalo)} kcal)</span>
              </p>
              <PencilBar value={meal.phanTramNhuCauNgay} />
              <ul className="mt-4 grid gap-2.5">
                <MacroLine icon="🥚" label="Đạm" value={n.chatDam} target={macro.chatDam} color={MACRO_COLORS.chatDam} />
                <MacroLine icon="🍚" label="Tinh bột" value={n.tinhBot} target={macro.tinhBot} color={MACRO_COLORS.tinhBot} />
                <MacroLine icon="🥑" label="Béo" value={n.chatBeo} target={macro.chatBeo} color={MACRO_COLORS.chatBeo} />
                <li className="flex flex-wrap justify-between gap-x-3 text-sm">
                  <span>
                    🥦 Xơ: <b>{fmt(n.chatXo, 1)} g</b>
                  </span>
                  <span className="text-pencil">mục tiêu {fmt(macro.chatXo)} g</span>
                </li>
              </ul>
            </div>
            <figure className="mx-auto">
              <MacroDonut slices={macroSlices(n)} centerLabel={`${fmt(n.chatDam + n.tinhBot + n.chatBeo, 0)} g`} centerSub="macro" unit="g" height={210} />
              <figcaption className="mt-1">
                <DonutLegend slices={macroSlices(n)} unit="g" />
              </figcaption>
            </figure>
          </div>
        </section>
      </div>

      <section className="paper-card notebook punched relative pb-4 pr-3 pt-6 sm:pr-6" aria-label="Thành phần">
        <span aria-hidden className="tape tape-left" />
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="h-card">Thành phần ({meal.thanhPhan.length})</h2>
          <span className="text-xs text-pencil sm:hidden">← vuốt ngang để xem đủ cột →</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-sm tabular-nums">
            <thead>
              <tr>
                <th className={th}>Thành phần</th>
                <th className={th}>Khẩu phần</th>
                <th className={cn(th, "text-right")}>Calo</th>
                <th className={cn(th, "text-right")}>Đạm</th>
                <th className={cn(th, "text-right")}>Tinh bột</th>
                <th className={cn(th, "text-right")}>Béo</th>
              </tr>
            </thead>
            <tbody>
              {meal.thanhPhan.map((c, i) => (
                <tr key={c.id ?? i} className="hover:bg-paper-2/60">
                  <td className={td}>
                    <b>{c.tenThanhPhan}</b>
                    {c.thamChieu && (
                      <small className="block text-xs text-pencil">
                        {c.thamChieu.tenThucPham} · {fmt(c.thamChieu.caloTren100g)} kcal/100g
                      </small>
                    )}
                  </td>
                  <td className={td}>
                    {fmt(c.khauPhan, 2)} {c.donViTinh}
                    <small className="block text-xs text-pencil">{fmt(c.khoiLuongQuyDoiGram, 1)} g</small>
                  </td>
                  <td className={cn(td, "text-right font-bold text-leaf-deep")}>{fmt(c.luongCalo)}</td>
                  <td className={cn(td, "text-right")}>{fmt(c.luongChatDam, 1)} g</td>
                  <td className={cn(td, "text-right")}>{fmt(c.luongTinhBot, 1)} g</td>
                  <td className={cn(td, "text-right")}>{fmt(c.luongChatBeo, 1)} g</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-bold">
                <td className="border-t-2 border-ink px-3 py-2.5">Tổng bữa</td>
                <td className="border-t-2 border-ink px-3 py-2.5">{fmt(gramTotal, 1)} g</td>
                <td className="border-t-2 border-ink px-3 py-2.5 text-right">{fmt(n.calo)} kcal</td>
                <td className="border-t-2 border-ink px-3 py-2.5 text-right">{fmt(n.chatDam, 1)} g</td>
                <td className="border-t-2 border-ink px-3 py-2.5 text-right">{fmt(n.tinhBot, 1)} g</td>
                <td className="border-t-2 border-ink px-3 py-2.5 text-right">{fmt(n.chatBeo, 1)} g</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {meal.aiGoc && <AiComparison meal={meal} />}

      <DeleteMealDialog meal={del ? meal : null} onClose={() => setDel(false)} onDeleted={() => router.replace("/meals")} />
      <AlertDialog open={revertOpen} onOpenChange={setRevertOpen}>
        <AlertDialogContent className={PAPER_DIALOG}>
          <span aria-hidden className="tape" />
          <AlertDialogHeader>
            <AlertDialogTitle className={PAPER_DIALOG_TITLE}>Hoàn tác về kết quả AI gốc?</AlertDialogTitle>
            <AlertDialogDescription>Tên món và thành phần sẽ được khôi phục như AI nhận diện ban đầu, dinh dưỡng được tính lại.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost">Giữ nguyên</AlertDialogCancel>
            <AlertDialogAction variant="ptit" onClick={(e) => { e.preventDefault(); revert.mutate(); }}>{revert.isPending ? "Đang khôi phục…" : "Hoàn tác"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
