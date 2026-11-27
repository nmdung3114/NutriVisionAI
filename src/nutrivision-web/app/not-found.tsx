import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TornPage } from "@/features/landing/torn-page";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

function Art404() {
  return (
    <svg width="170" height="130" viewBox="0 0 170 130" role="img" aria-label="Kính lúp tìm mãi không thấy trang">
      <defs>
        <filter id="r4">
          <feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="9" />
          <feDisplacementMap in="SourceGraphic" scale="2.6" />
        </filter>
      </defs>
      <g filter="url(#r4)" strokeLinecap="round" strokeLinejoin="round">
        <text x="4" y="92" fontFamily="var(--font-pangolin), cursive" fontSize="74" fill="var(--ptit)" opacity=".9">
          4
        </text>
        <circle cx="86" cy="64" r="30" fill="var(--water-soft)" stroke="var(--ink)" strokeWidth="3" />
        <path d="M72 52c5-6 13-8 20-5" fill="none" stroke="var(--sheet)" strokeWidth="4" />
        <path d="M108 86l20 22" stroke="var(--ink)" strokeWidth="9" />
        <text x="74" y="78" fontFamily="var(--font-pangolin), cursive" fontSize="40" fill="var(--ink)">
          0
        </text>
        <text x="126" y="92" fontFamily="var(--font-pangolin), cursive" fontSize="74" fill="var(--ptit)" opacity=".9">
          4
        </text>
      </g>
    </svg>
  );
}

export default function NotFound() {
  return (
    <TornPage
      art={<Art404 />}
      artNote={
        <>
          trang này hình như bị xé
          <br />
          khỏi cuốn sổ mất rồi…
        </>
      }
      title="404 · Không tìm thấy trang bạn cần"
      description="Trang có thể đã bị xóa hoặc đường dẫn không chính xác."
      actions={
        <Button asChild size="lg" variant="ptit">
          <Link href="/">
            <ArrowLeft /> Về trang chủ
          </Link>
        </Button>
      }
      sticky={{ title: "Ghi chú nhỏ", body: "Kiểm tra lại đường dẫn nhé – có khi chỉ thiếu một chữ thôi." }}
    />
  );
}
