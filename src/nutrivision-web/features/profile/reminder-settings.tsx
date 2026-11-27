"use client";

import { useEffect, useState } from "react";
import { BellOff, BellRing, Info } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { showNotification } from "@/hooks/use-meal-reminders";
import { MAIN_MEALS, loadReminders, saveReminders, type ReminderSettings as Settings } from "@/lib/reminders";
import { MEAL_THEME, mealTypeEmoji, mealTypeLabel } from "@/lib/meal";
import { cn } from "@/lib/utils";

type Perm = NotificationPermission | "unsupported";

/** Cài đặt nhắc giờ ăn (lưu trên thiết bị này). */
export function ReminderSettings() {
  const [s, setS] = useState<Settings | null>(null);
  const [perm, setPerm] = useState<Perm>("default");
  useEffect(() => {
    setS(loadReminders());
    setPerm(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  }, []);
  if (!s) return null;

  const update = (next: Settings) => {
    setS(next);
    saveReminders(next);
  };

  const toggle = async (on: boolean) => {
    if (on && perm !== "granted") {
      if (perm === "unsupported") return toast.error("Trình duyệt này không hỗ trợ thông báo.");
      const p = await Notification.requestPermission();
      setPerm(p);
      if (p !== "granted") return toast.error("Bạn chưa cho phép thông báo. Hãy bật trong cài đặt trình duyệt.");
    }
    update({ ...s, enabled: on });
    toast.success(on ? "Đã bật nhắc giờ ăn" : "Đã tắt nhắc giờ ăn");
  };

  const sample = MAIN_MEALS[MAIN_MEALS.length - 1];

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <section className="paper-card notebook punched relative py-6 pr-5 sm:pr-6" aria-label="Nhắc giờ ăn">
        <span className="tape tape-left" aria-hidden />
        <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="h-card">⏰ Nhắc giờ ăn</h2>
            <p className="serif-note text-sm">Nhận thông báo khi đến giờ ăn mà bạn chưa ghi bữa đó.</p>
          </div>
          <label className="flex cursor-pointer items-center gap-3 font-bold">
            <Switch
              checked={s.enabled}
              onCheckedChange={(v) => void toggle(v)}
              aria-label="Bật nhắc giờ ăn"
              className="h-[30px] w-[52px] border-[1.5px] border-ink px-[3px] [&>span]:size-[21px] [&>span]:border-[1.5px] [&>span]:border-ink [&>span]:bg-sheet [&>span[data-state=checked]]:translate-x-[20px] dark:[&>span]:bg-ink"
            />
            <span aria-hidden>{s.enabled ? "Đang bật" : "Đang tắt"}</span>
          </label>
        </div>

        <div className="grid gap-1">
          {MAIN_MEALS.map((m) => (
            <div key={m} className="grid min-h-16 grid-cols-[minmax(0,1fr)_140px] items-center gap-3.5 border-b-[1.5px] border-dashed border-rule sm:grid-cols-[minmax(0,1fr)_150px]">
              <label htmlFor={`nhac-${m}`} className="flex items-center gap-2.5">
                <span aria-hidden className={cn("inline-flex rounded-full px-2.5 py-0.5 text-sm", MEAL_THEME[m].soft)}>
                  {mealTypeEmoji(m)}
                </span>
                <b className="font-hand text-[21px] font-normal">{mealTypeLabel(m)}</b>
              </label>
              <Input
                id={`nhac-${m}`}
                type="time"
                value={s.times[m]}
                disabled={!s.enabled}
                onChange={(e) => e.target.value && update({ ...s, times: { ...s.times, [m]: e.target.value } })}
                className="text-center font-bold"
              />
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12.5px] font-semibold",
              perm === "granted" ? "border-leaf/30 bg-leaf-soft text-leaf-deep" : perm === "denied" ? "border-ptit/30 bg-ptit-soft text-danger-strong" : "border-rule bg-paper-2 text-ink-2",
            )}
          >
            <span aria-hidden className="size-2 rounded-full bg-current" />
            {perm === "granted" ? "Đã cho phép thông báo" : perm === "denied" ? "Thông báo đang bị chặn" : perm === "unsupported" ? "Không hỗ trợ thông báo" : "Chưa cho phép thông báo"}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={perm !== "granted"}
            onClick={() => void showNotification("Thử thông báo NutriVision 🔔", "Bạn sẽ nhận nhắc nhở như thế này khi đến giờ ăn.", "/meals/new")}
          >
            <span aria-hidden>🔔</span> Gửi thông báo thử
          </Button>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-sm text-pencil">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {perm === "denied"
            ? "Thông báo đang bị chặn, hãy cho phép trong cài đặt trình duyệt."
            : perm === "unsupported"
              ? "Trình duyệt không hỗ trợ thông báo."
              : "Cài đặt lưu trên thiết bị này. Nhắc nhở hoạt động khi NutriVision đang mở (tab hoặc ứng dụng đã cài)."}
        </p>
      </section>

      <div className="space-y-7">
        <div>
          <p className="font-hand text-lg text-pencil">Thông báo sẽ trông thế này:</p>
          <div className="mt-1.5 grid grid-cols-[40px_1fr] gap-3 rounded-xl border border-input bg-sheet px-3.5 py-3 text-[13.5px] shadow-lift" role="note" aria-label="Ví dụ thông báo nhắc giờ ăn">
            <span className="grid size-10 place-items-center rounded-[10px] bg-leaf-soft" aria-hidden>
              {s.enabled ? <BellRing className="size-5 text-leaf-deep" /> : <BellOff className="size-5 text-pencil" />}
            </span>
            <div className="min-w-0">
              <span className="text-[11.5px] text-pencil">NutriVision · {s.times[sample]}</span>
              <br />
              <b>Đến giờ {mealTypeLabel(sample).toLowerCase()} rồi! 🍽️</b>
              <br />
              Chụp ảnh món ăn để NutriVision AI ghi lại dinh dưỡng giúp bạn.
            </div>
          </div>
          <p className="mt-1.5 text-xs text-pencil">Bấm vào thông báo để ghi ngay bữa đó.</p>
        </div>
        <aside className="sticky-note">
          <span className="pin" aria-hidden />
          <h4>Lưu ý nhỏ 🙏</h4>
          Nhắc nhở <b>chỉ chạy khi NutriVision đang mở</b> (tab trình duyệt hoặc ứng dụng đã cài). Mỗi bữa nhắc một lần mỗi ngày và sẽ bỏ qua nếu bạn đã ghi bữa đó.
        </aside>
        <aside className="sticky-note sticky-blue rotate-[1.2deg]">
          <span className="pin" aria-hidden />
          <h4>Cài đặt nằm trên máy này</h4>
          Đổi giờ được lưu ngay vào trình duyệt, không đồng bộ sang điện thoại hay máy khác.
        </aside>
      </div>
    </div>
  );
}
