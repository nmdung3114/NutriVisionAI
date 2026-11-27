"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Góc khung ngắm vẽ tay (nét bút trắng hơi cong). */
function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden className={cn("absolute size-8 drop-shadow-[0_1px_2px_rgba(0,0,0,.45)]", className)}>
      <path d="M3 33 Q1.5 12 3.5 4.5 Q9 2 33 3" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Lớp phủ khi AI đang quét ảnh: khung ngắm 4 góc vẽ tay nhấp nháy, nét quét bút dạ; xong thì đóng dấu ✓. */
export function ScanOverlay({ done }: { done: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className={cn("absolute inset-0 transition-colors duration-500", done ? "bg-leaf/25" : "bg-ink/10")} />
      <motion.div
        className="absolute inset-2.5"
        animate={reduce || done ? undefined : { opacity: [1, 0.45, 1] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <Corner className="left-0 top-0" />
        <Corner className="right-0 top-0 rotate-90" />
        <Corner className="bottom-0 right-0 rotate-180" />
        <Corner className="bottom-0 left-0 -rotate-90" />
      </motion.div>
      {!done && <div className="animate-scan-line absolute inset-x-4 h-[3px] rounded-full bg-[#8fc45a] opacity-90 shadow-[0_0_0_1px_rgba(255,255,255,.6)]" />}
      {done && (
        <motion.div
          initial={reduce ? false : { scale: 1.6, opacity: 0, rotate: -20 }}
          animate={{ scale: 1, opacity: 1, rotate: -12 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="stamp stamp-green bg-[#fffdf8]/90 opacity-100">
            <span>
              <Check className="mx-auto size-6" strokeWidth={3} />
              <b>XONG</b>
            </span>
          </span>
        </motion.div>
      )}
    </div>
  );
}

const STEPS = ["Gửi ảnh lên máy chủ", "AI nhận diện món & thành phần", "Đối chiếu bảng dinh dưỡng, tạo bản nháp"];

/** Các bước thật của yêu cầu: bước 1 xong khi đã gửi, bước 2–3 do server làm trong cùng một request → xong khi có kết quả. */
export function ScanSteps({ done }: { done: boolean }) {
  return (
    <ol className="mt-3 space-y-1.5 text-sm">
      {STEPS.map((s, i) => {
        const complete = i === 0 || done;
        const active = !done && i === 1;
        return (
          <li key={s} className={cn("flex items-center gap-2", complete && "text-ink", !complete && !active && "text-pencil")}>
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full border-[1.5px] text-[10px] font-bold",
                complete ? "border-leaf bg-leaf text-white" : active ? "border-leaf text-leaf" : "border-rule",
              )}
            >
              {complete ? <Check className="size-3" strokeWidth={3} /> : active ? <Loader2 className="size-3 animate-spin" /> : i + 1}
            </span>
            <span className={cn(complete && "line-through decoration-leaf/60 decoration-2")}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}
