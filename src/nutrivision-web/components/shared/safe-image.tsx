"use client";

import { useState } from "react";
import { Soup } from "lucide-react";
import { assetUrl } from "@/lib/config";
import { cn } from "@/lib/utils";

/**
 * Ảnh từ backend (URL ký, có hạn) với fallback khi lỗi/không có:
 * ô giấy kẻ dòng mờ + hình bát vẽ nét mảnh (không dùng ảnh minh họa giả).
 */
export function SafeImage({ src, alt, className, fallbackLabel }: { src: string | null | undefined; alt: string; className?: string; fallbackLabel?: string }) {
  const [failed, setFailed] = useState(false);
  const url = assetUrl(src);
  if (!url || failed) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-1 bg-[#f6efe3] bg-[repeating-linear-gradient(0deg,transparent_0_15px,rgba(120,100,170,.14)_15px_16px)] text-[#8a8478]",
          className,
        )}
        aria-label={alt}
        role="img"
      >
        <Soup className="size-1/3 max-h-12 min-h-5 min-w-5 max-w-12" strokeWidth={1.6} />
        {fallbackLabel && <span className="font-hand text-[15px] leading-tight">{fallbackLabel}</span>}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className={cn("object-cover", className)} onError={() => setFailed(true)} loading="lazy" />;
}
