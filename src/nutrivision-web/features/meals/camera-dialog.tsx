"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { PAPER_DIALOG, PAPER_DIALOG_TITLE } from "./notebook-ui";

/** Viewfinder dùng getUserMedia; chụp frame ra File JPEG. */
export function CameraDialog({ open, onOpenChange, onCapture }: { open: boolean; onOpenChange: (o: boolean) => void; onCapture: (f: File) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setError(null);
    setReady(false);
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Trình duyệt không hỗ trợ camera. Hãy chọn ảnh từ thiết bị.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } }, audio: false });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
          setReady(true);
        }
      } catch {
        setError("Không truy cập được camera. Hãy cấp quyền camera cho trang web hoặc chọn ảnh từ thiết bị.");
      }
    })();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [open]);

  const snap = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext("2d")?.drawImage(v, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        onCapture(new File([blob], `chup-${Date.now()}.jpg`, { type: "image/jpeg" }));
        onOpenChange(false);
      },
      "image/jpeg",
      0.92,
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(PAPER_DIALOG, "max-w-xl")}>
        <span aria-hidden className="tape" />
        <DialogHeader>
          <DialogTitle className={PAPER_DIALOG_TITLE}>Chụp ảnh bữa ăn</DialogTitle>
          <DialogDescription>Đặt món ăn vào khung hình rồi bấm chụp.</DialogDescription>
        </DialogHeader>
        {error ? (
          <p role="alert" className="rounded-xl border-[1.5px] border-ptit/30 bg-ptit-soft p-4 text-sm text-ptit-deep">
            {error}
          </p>
        ) : (
          <div className="relative overflow-hidden rounded-[10px] bg-[#2f2c27]">
            <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full object-cover" />
            {!ready && <div className="absolute inset-0 flex items-center justify-center font-hand text-xl text-[#e9e2d3]">Đang mở camera…</div>}
            <div aria-hidden className="pointer-events-none absolute inset-4 opacity-75">
              {["left-0 top-0", "right-0 top-0 rotate-90", "bottom-0 right-0 rotate-180", "bottom-0 left-0 -rotate-90"].map((c) => (
                <svg key={c} viewBox="0 0 36 36" className={cn("absolute size-8", c)}>
                  <path d="M3 33 Q1.5 12 3.5 4.5 Q9 2 33 3" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
          {!error && (
            <Button variant="ptit" onClick={snap} disabled={!ready}>
              <Camera /> Chụp
            </Button>
          )}
          {error && (
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              <RefreshCw /> Chọn ảnh khác
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
