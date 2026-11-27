"use client";

import { useState } from "react";
import { assetUrl } from "@/lib/config";
import { cn } from "@/lib/utils";

/** Hình đĩa ăn vẽ tay cho khung polaroid chưa có ảnh (khung polaroid luôn là giấy sáng nên dùng mực cố định). */
function PlateSketch() {
  const ink = { stroke: "#6b665c", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
      <ellipse cx="54" cy="56" rx="30" ry="25" {...ink} />
      <ellipse cx="54" cy="56" rx="18" ry="14" {...ink} strokeDasharray="3 4" />
      <path d="M14 26v16M19 26v16M24 26v16M19 42v34" {...ink} />
      <path d="M88 24c-4 6-5 15-1 22v30" {...ink} />
      <path d="M48 52q6-6 12 0" stroke="#3f8a4a" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * Ảnh polaroid: ảnh món THẬT từ backend; nếu không có hoặc lỗi tải thì là khung trống có hình đĩa vẽ tay.
 * Không bao giờ dùng ảnh minh họa thay cho ảnh món của người dùng.
 */
export function Polaroid({
  src,
  alt,
  caption,
  tilt = "l",
  className,
  children,
}: {
  src: string | null | undefined;
  alt: string;
  caption?: React.ReactNode;
  tilt?: "l" | "r";
  className?: string;
  children?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const url = assetUrl(src);
  return (
    <figure className={cn("polaroid m-0", tilt === "r" && "polaroid-r", className)}>
      {children}
      {url && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <div className="aspect-square w-full rounded-[2px] bg-[#f6efe3] p-[12%]" role="img" aria-label={`${alt} (chưa có ảnh)`}>
          <PlateSketch />
        </div>
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
