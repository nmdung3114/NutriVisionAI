"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertCircle, Camera, Check, ImagePlus, Loader2, PenLine, ScanLine, Trash2, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mealsApi } from "@/lib/api/meals";
import { ApiError, errorHint, errorMessage } from "@/lib/api/errors";
import { formatBytes, validateMealImage } from "@/lib/image";
import { MEAL_THEME, MEAL_TYPES, isMealType, mealTypeByHour } from "@/lib/meal";
import { QuickLog } from "./quick/quick-log";
import { ScanOverlay, ScanSteps } from "./scan-overlay";
import { cn } from "@/lib/utils";
import type { LoaiBuaAn } from "@/types/api";
import { CameraDialog } from "./camera-dialog";
import { NoteChip, NotebookHead, PencilBar } from "./notebook-ui";
import { formatDayMonth, todayStr } from "@/lib/date";

/** Khung giờ gợi ý theo `mealTypeByHour` trong lib/meal. */
const MEAL_HOURS: Record<LoaiBuaAn, string> = { Sang: "6:00 – 10:00", Trua: "11:00 – 14:00", Toi: "18:00 – 21:00", Phu: "giờ khác" };

interface Picked {
  file: File;
  url: string;
  width: number;
  height: number;
}

export const scanNoticeKey = (id: string) => `nv_scan_notice_${id}`;

export function ScanPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const params = useSearchParams();
  const [loai, setLoai] = useState<LoaiBuaAn>("Trua");
  const [picked, setPicked] = useState<Picked | null>(null);
  const [error, setError] = useState<{ title: string; hint?: string } | null>(null);
  const [drag, setDrag] = useState(false);
  const [camera, setCamera] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const captureRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = params.get("loai");
    setLoai(isMealType(q) ? q : mealTypeByHour(new Date().getHours()));
  }, [params]);

  useEffect(() => {
    return () => {
      if (picked) URL.revokeObjectURL(picked.url);
    };
  }, [picked]);

  // Tiến trình giả lập tiệm cận 95% trong khi chờ AI.
  useEffect(() => {
    if (!scanning) return;
    setProgress(4);
    const t = setInterval(() => setProgress((p) => (p < 95 ? p + (95 - p) * 0.04 : p)), 400);
    return () => clearInterval(t);
  }, [scanning]);

  const accept = useCallback(async (file: File | undefined) => {
    if (!file) return;
    const res = await validateMealImage(file);
    if ("error" in res) {
      setPicked(null);
      setError({ title: res.error });
      return;
    }
    setError(null);
    setPicked({ file, url: URL.createObjectURL(file), width: res.width, height: res.height });
  }, []);

  const startScan = async () => {
    if (!picked) return;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setScanning(true);
    setError(null);
    try {
      const meal = await mealsApi.scan(picked.file, loai, undefined, ctrl.signal);
      setProgress(100);
      setDone(true);
      void qc.invalidateQueries({ queryKey: ["meals"] });
      if (meal.aiThatBai) {
        try {
          sessionStorage.setItem(scanNoticeKey(meal.id), meal.thongBaoAI ?? "AI không nhận diện được món ăn. Hãy nhập thủ công.");
        } catch {
          /* bỏ qua */
        }
        toast.warning("AI chưa nhận diện được món ăn – hãy nhập thủ công.");
      }
      await new Promise((r) => setTimeout(r, 600)); // cho người dùng thấy dấu ✓ hoàn tất
      router.push(`/meals/review/${meal.id}`);
    } catch (e) {
      setScanning(false);
      if (e instanceof ApiError && e.code === "ABORTED") {
        toast.info("Đã hủy nhận diện.");
        return;
      }
      setError({ title: errorMessage(e), hint: e instanceof ApiError ? errorHint(e.code) : undefined });
    }
  };

  const loaiShort = MEAL_TYPES.find((t) => t.value === loai)?.short.toLowerCase() ?? "";
  const openCamera = () => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (!coarse && "mediaDevices" in navigator) setCamera(true);
    else captureRef.current?.click();
  };

  return (
    <div>
      <NotebookHead
        crumb={
          <>
            <Link href="/dashboard" className="underline-offset-2 hover:underline">
              Tổng quan
            </Link>{" "}
            › Ghi bữa ăn
          </>
        }
        title="Hôm nay mình ăn gì?"
        highlight="Ghi lại nhé"
        note="Bước 1/2 · Chọn loại bữa và tải ảnh để AI nhận diện món ăn."
        actions={
          <Button type="button" variant="outline" disabled={scanning} onClick={() => router.push(`/meals/review/new?mode=manual&loai=${loai}`)}>
            <PenLine /> Nhập tay món ăn
          </Button>
        }
      />

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="paper-card notebook punched relative pb-5 pr-4 pt-6 sm:pr-6" aria-label="Ghi bữa ăn bằng ảnh">
          <span aria-hidden className="tape tape-left" />
          <fieldset>
            <legend className="h-card">
              <span className="font-hand text-lg text-ptit">①</span> Bữa nào đây?
            </legend>
            <div className="mb-1 mt-3 grid grid-cols-2 gap-3 xl:grid-cols-4" role="radiogroup" aria-label="Loại bữa ăn">
              {MEAL_TYPES.map((t) => {
                const on = loai === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={scanning}
                    onClick={() => setLoai(t.value)}
                    className={cn(
                      "relative grid justify-items-center gap-0.5 rounded-wobble border-[1.5px] px-1.5 pb-2.5 pt-3 text-center transition-transform outline-none focus-visible:ring-[3px] focus-visible:ring-star focus-visible:ring-offset-2 disabled:opacity-60 motion-reduce:transition-none",
                      on ? cn("-rotate-1 scale-[1.04] border-transparent", MEAL_THEME[t.value].solid) : "border-rule bg-sheet hover:-translate-y-0.5",
                    )}
                  >
                    {on && (
                      <span aria-hidden className="absolute -right-1.5 -top-2 grid size-6 place-items-center rounded-full bg-ptit text-white shadow-sm">
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                    )}
                    <span aria-hidden className="text-[26px] leading-tight">
                      {t.emoji}
                    </span>
                    <b className="font-hand text-[17px] font-normal sm:text-[19px]">{t.label}</b>
                    <small className={cn("text-[11.5px]", on ? "text-white/85" : "text-pencil")}>{MEAL_HOURS[t.value]}</small>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <h2 className="h-card mt-6">
            <span className="font-hand text-lg text-ptit">②</span> Dán ảnh món ăn vào đây
          </h2>

          {error && (
            <div role="alert" className="mt-3 flex items-start gap-3 rounded-xl border-[1.5px] border-ptit/30 bg-ptit-soft px-4 py-3 text-sm text-ptit-deep">
              <AlertCircle className="mt-0.5 size-5 shrink-0" />
              <div>
                <b className="block">{error.title}</b>
                {error.hint && error.hint !== error.title && <span>{error.hint}</span>}
              </div>
            </div>
          )}

          {!picked ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                void accept(e.dataTransfer.files?.[0]);
              }}
              className={cn(
                "mt-3 rounded-wobble border-2 border-dashed px-5 py-8 text-center transition-colors sm:py-10",
                drag ? "border-leaf bg-leaf-soft" : "border-grid-strong bg-sheet/80",
              )}
            >
              <UploadCloud aria-hidden className="mx-auto size-11 text-leaf" strokeWidth={1.6} />
              <p className="mt-2 font-hand text-[22px] leading-tight">Kéo thả ảnh món ăn vào đây</p>
              <p className="mt-1 text-sm text-pencil">JPG, JPEG, PNG hoặc WEBP · tối đa 10MB · tối thiểu 224×224 px</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Button type="button" onClick={() => fileRef.current?.click()}>
                  <ImagePlus /> Chọn ảnh từ máy
                </Button>
                <Button type="button" variant="outline" onClick={openCamera}>
                  <Camera /> Chụp ảnh
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid items-center justify-items-center gap-6 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:justify-items-stretch">
              <figure className="polaroid w-full max-w-[300px]">
                <span aria-hidden className="tape" />
                <div className="relative overflow-hidden rounded-[2px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={picked.url} alt="Ảnh bữa ăn đã chọn" className="aspect-[4/3] w-full bg-[#f3ece0] object-contain" />
                  {scanning && <ScanOverlay done={done} />}
                </div>
                <figcaption>
                  bữa {loaiShort} · {formatDayMonth(todayStr())}
                </figcaption>
              </figure>
              <div className="w-full min-w-0">
                <dl className="grid gap-1 text-sm">
                  <dt className="font-hand text-[15px] text-pencil">Tên tệp</dt>
                  <dd className="mb-1.5 truncate font-semibold">{picked.file.name}</dd>
                  <dt className="font-hand text-[15px] text-pencil">Dung lượng</dt>
                  <dd className="mb-1.5 font-semibold tabular-nums">{formatBytes(picked.file.size)}</dd>
                  <dt className="font-hand text-[15px] text-pencil">Kích thước</dt>
                  <dd className="mb-1.5 flex flex-wrap items-center gap-2 font-semibold tabular-nums">
                    {picked.width}×{picked.height} px <NoteChip tone="ok">✓ hợp lệ</NoteChip>
                  </dd>
                </dl>
                <div className="mt-1 flex flex-wrap gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={() => setPicked(null)} disabled={scanning} className="border-ptit/30 bg-ptit-soft text-ptit-deep hover:bg-ptit-soft/70">
                    <Trash2 /> Xóa ảnh
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={openCamera} disabled={scanning}>
                    <Camera /> Chụp lại
                  </Button>
                </div>
                <p className="serif-note mb-0 mt-3 text-sm">Ảnh rõ cả đĩa, đủ sáng – AI sẽ đoán chuẩn hơn đấy.</p>
              </div>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Chọn tệp ảnh" onChange={(e) => { void accept(e.target.files?.[0]); e.target.value = ""; }} />
          <input ref={captureRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-label="Chụp ảnh bằng camera" onChange={(e) => { void accept(e.target.files?.[0]); e.target.value = ""; }} />

          {scanning && (
            <div className="mt-5 rounded-wobble border-[1.5px] border-rule bg-sheet p-4" role="status" aria-live="polite">
              <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 font-hand text-lg">
                  <ScanLine className="size-4 text-leaf" /> {done ? "Hoàn tất! Đang mở kết quả…" : "AI đang phân tích món ăn…"}
                </span>
                <span className="font-bold tabular-nums text-leaf-deep">{Math.round(progress)}%</span>
              </div>
              <PencilBar value={progress} label="Tiến độ nhận diện" />
              <ScanSteps done={done} />
              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="serif-note text-xs">Có thể mất đến vài chục giây, vui lòng không đóng trang.</p>
                {!done && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => abortRef.current?.abort()}>
                    <X /> Hủy
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 border-t-2 border-dashed border-grid-strong pt-4 sm:flex-row sm:items-center sm:justify-between">
            <Button type="button" variant="ghost" disabled={scanning} onClick={() => router.push(`/meals/review/new?mode=manual&loai=${loai}`)}>
              <PenLine /> Nhập tay món ăn
            </Button>
            <Button type="button" variant="ptit" size="lg" className="font-extrabold" disabled={!picked || scanning} onClick={() => void startScan()}>
              {scanning ? <Loader2 className="animate-spin" /> : <ScanLine />} TIẾP TỤC NHẬN DIỆN AI
            </Button>
          </div>
        </section>

        <aside className="grid gap-6 pt-2 md:grid-cols-2 lg:grid-cols-1" aria-label="Lưu ý về ảnh">
          <article className="sticky-note">
            <span className="pin" />
            <h4>📏 Ảnh thế nào thì nhận?</h4>
            <ul className="list-disc space-y-1 pl-[18px] text-sm">
              <li>
                <b className="text-leaf-deep">JPG, JPEG, PNG, WEBP</b> – hệ thống đọc cả “chữ ký” tệp, đổi đuôi .gif thành .jpg là không qua được đâu nha.
              </li>
              <li>
                Tối đa <b>10 MB</b>.
              </li>
              <li>
                Mỗi cạnh tối thiểu <b>224 px</b>.
              </li>
            </ul>
          </article>
          <article className="sticky-note sticky-green rotate-[1.3deg] motion-reduce:rotate-0">
            <span className="pin" />
            <h4>📸 Mẹo chụp</h4>
            <span className="text-sm">Chụp từ trên xuống, thấy rõ cả đĩa và bát canh. Món nhiều lớp (bún, phở) thì gắp bớt rau lên cho AI thấy sợi.</span>
          </article>
          <section className="paper-card p-5 shadow-none md:col-span-2 lg:col-span-1">
            <h3 className="h-card text-[19px]">Kết quả AI chỉ là gợi ý</h3>
            <p className="mt-1.5 text-sm">
              AI tạo một <b>bản nháp</b>. Bữa ăn chỉ được tính vào tổng hôm nay khi bạn kiểm tra và bấm <i>Xác nhận</i> ở bước 2. Bản nháp bỏ dở sẽ tự dọn sau 24 giờ cùng ảnh.
            </p>
          </section>
        </aside>
      </div>

      {!scanning && (
        <div className="mt-8">
          <QuickLog title="Hoặc ghi lại món hay ăn" compact loai={loai} />
        </div>
      )}
      <CameraDialog open={camera} onOpenChange={setCamera} onCapture={(f) => void accept(f)} />
    </div>
  );
}
