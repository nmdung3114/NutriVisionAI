"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TornPage } from "@/features/landing/torn-page";

function ArtError() {
  return (
    <svg width="150" height="120" viewBox="0 0 150 120" role="img" aria-label="Chiếc bút chì bị gãy">
      <defs>
        <filter id="r6">
          <feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="2.6" />
        </filter>
      </defs>
      <g filter="url(#r6)" strokeLinejoin="round" strokeLinecap="round" stroke="var(--ink)" strokeWidth="2.6">
        <path d="M14 82 62 50l8 12-48 32z" fill="var(--star)" />
        <path d="M14 82l8 12-12 6z" fill="var(--sheet)" />
        <path d="M84 46l46-30 8 12-46 30z" fill="var(--star)" />
        <path d="M130 16l8 12 4-3-8-12z" fill="var(--ptit)" />
        <path d="M68 66l8-10M74 70l6-8M72 44l6 10" stroke="var(--ptit)" />
      </g>
    </svg>
  );
}

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Lỗi giao diện:", error.name, error.digest);
  }, [error]);
  return (
    <TornPage
      role="alert"
      art={<ArtError />}
      artNote="ối, bút chì gãy mất rồi…"
      title="Đã có lỗi xảy ra"
      description="Rất tiếc, giao diện gặp sự cố ngoài ý muốn. Hãy thử tải lại."
      actions={
        <>
          <Button size="lg" onClick={reset}>
            <RotateCw /> Thử lại
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">Về trang chủ</Link>
          </Button>
        </>
      }
      sticky={{ title: "Mẹo nhỏ", body: "Nếu lỗi lặp lại, hãy tải lại trang hoặc đăng nhập lại nhé." }}
      stickyTone="sticky-pink"
    />
  );
}
