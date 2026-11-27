import { Check } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Signature } from "./signature";

const POINTS = [
  "Chụp ảnh món ăn, AI nhận diện trong vài giây",
  "Tính calo và dinh dưỡng theo khẩu phần thật",
  "Báo cáo tuần/tháng và gợi ý món ăn phù hợp",
];

/** Khung trang tài khoản: bên trái tranh màu nước Học viện, bên phải tờ giấy chứa form. */
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside
        aria-label="Giới thiệu NutriVision AI"
        className="relative flex min-h-[220px] flex-col justify-between overflow-hidden border-b-2 border-dashed border-rule bg-cover bg-[center_30%] bg-no-repeat p-6 lg:min-h-0 lg:border-b-0 lg:border-r-2 lg:px-12 lg:py-10"
        style={{ backgroundImage: "linear-gradient(180deg, transparent 40%, var(--paper) 100%), url(/images/ptit-toa-nha-mau-nuoc.jpg)" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="rounded-wobble bg-sheet/90 px-3 py-2 shadow-paper">
            <Logo />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/ptit-logo.png" alt="Logo Học viện Công nghệ Bưu chính Viễn thông" width={72} height={72} className="size-14 drop-shadow lg:size-[72px]" />
        </div>

        <div className="relative hidden max-w-[440px] lg:block">
          <figure className="polaroid polaroid-r absolute -top-48 right-24 w-40">
            <span className="tape tape-green" aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/salad-mau-nuoc.jpg" alt="" />
            <figcaption>bữa trưa của mình</figcaption>
          </figure>
          <div className="paper-card px-5 py-[18px]">
            <div className="stamp stamp-sm absolute -right-4 -top-8" aria-hidden>
              <span>
                PTIT<b>2026</b>đồ án
              </span>
            </div>
            <h2 className="h-display text-[34px]">
              Ăn ngon, sống khỏe,
              <br />
              <span className="squiggle">hiểu rõ</span> từng bữa ăn.
            </h2>
            <ul className="mt-4 grid gap-2 text-[14.5px] text-ink-2">
              {POINTS.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-leaf" strokeWidth={2.5} />
                  {p}
                </li>
              ))}
            </ul>
            <p className="serif-note mt-3 text-[13px]">© NutriVision AI – Đồ án tốt nghiệp · Học viện Công nghệ Bưu chính Viễn thông</p>
          </div>
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-[440px]">
          <section className="paper-card px-6 py-7 sm:px-8">
            <span className="tape" aria-hidden />
            <h1 className="h-page">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-pencil">{subtitle}</p>}
            <div className="mt-6">{children}</div>
            {footer && <div className="mt-6 border-t-2 border-dashed border-rule pt-4 text-center text-sm text-pencil">{footer}</div>}
          </section>
          <Signature />
        </div>
      </main>
    </div>
  );
}
