"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { FullPageLoader } from "@/components/layout/app-shell";
import { Signature } from "@/components/layout/signature";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

const INK = "#2a2823";

/** Biểu tượng vẽ tay cho bốn tờ giấy nhớ (chỉ trang trí). */
const ICONS = {
  camera: (
    <>
      <path d="M6 14h7l4-5h14l4 5h7v24H6z" fill="#fff" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="24" cy="25" r="7.5" fill="#e8f2dc" stroke={INK} strokeWidth="2.2" />
      <path d="M36 19h2" stroke="#c8102e" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  target: (
    <>
      <circle cx="24" cy="24" r="17" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <circle cx="24" cy="24" r="10" fill="#fbe9e9" stroke="#c8102e" strokeWidth="2.2" />
      <circle cx="24" cy="24" r="3.5" fill="#c8102e" />
      <path d="M24 24 40 8M34 8h6v6" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </>
  ),
  chart: (
    <>
      <path d="M7 41V8M7 41h34" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <rect x="12" y="26" width="6" height="13" fill="#e2a92b" />
      <rect x="21" y="18" width="6" height="21" fill="#3f8a4a" />
      <rect x="30" y="22" width="6" height="17" fill="#4a86d6" />
      <path d="M11 20l9-7 8 4 10-9" stroke="#c8102e" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </>
  ),
  pdf: (
    <>
      <path d="M11 5h18l9 9v29H11z" fill="#fff" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M29 5v9h9" fill="none" stroke={INK} strokeWidth="2.2" />
      <path d="M16 24h16M16 30h16M16 36h10" stroke="#8a8478" strokeWidth="2" strokeLinecap="round" />
      <rect x="24" y="33" width="20" height="11" rx="2" fill="#c8102e" />
      <text x="34" y="41.5" fontSize="7.5" textAnchor="middle" fill="#fff" fontFamily="Pangolin, cursive">
        PDF
      </text>
    </>
  ),
};

const FEATURES = [
  { icon: ICONS.camera, tone: "", tilt: "-rotate-[1.2deg]", title: "Nhận diện bằng AI", text: "Chụp ảnh món ăn, AI tách thành phần và ước tính khẩu phần trong vài giây." },
  { icon: ICONS.target, tone: "sticky-green", tilt: "rotate-[1.4deg]", title: "Mục tiêu cá nhân hóa", text: "Tự động tính BMI, BMR, TDEE và mục tiêu calo phù hợp với thể trạng của bạn." },
  { icon: ICONS.chart, tone: "sticky-blue", tilt: "-rotate-[0.6deg]", title: "Báo cáo trực quan", text: "Theo dõi calo, đạm, tinh bột, béo theo ngày, tuần, tháng cùng khuyến nghị thông minh." },
  { icon: ICONS.pdf, tone: "sticky-pink", tilt: "rotate-[1.8deg]", title: "Xuất PDF / CSV", text: "Tải báo cáo dinh dưỡng của bạn để lưu trữ hoặc chia sẻ với chuyên gia." },
];

/** Vòng tròn vẽ tay quanh số thứ tự bước. */
function StepNumber({ n, turn }: { n: number; turn: number }) {
  return (
    <span className="relative grid size-[54px] place-items-center font-hand text-[30px] text-ptit">
      <svg viewBox="0 0 54 54" className="absolute inset-0" aria-hidden>
        <path
          d="M27 4c13 0 23 9 23 22 0 14-10 24-24 24S4 41 4 27C4 14 14 5 29 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          transform={`rotate(${turn} 27 27)`}
        />
      </svg>
      {n}
    </span>
  );
}

export function Landing() {
  const { status } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);
  if (status !== "anonymous") return <FullPageLoader />;

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-8 md:px-6">
      {/* bộ lọc "nét run tay" cho các hình vẽ */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <filter id="rough">
            <feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="5" />
            <feDisplacementMap in="SourceGraphic" scale="2.6" />
          </filter>
        </defs>
      </svg>

      <header className="flex items-center justify-between gap-3 py-4 md:py-[18px]">
        <div className="flex min-w-0 items-center gap-3.5">
          <Logo className="max-[460px]:[&_svg]:size-9 max-[920px]:[&>span>span+span]:hidden" />
          <span className="hidden h-[34px] w-0.5 rounded-sm bg-ptit/30 lg:block" aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/ptit-logo.png" alt="Logo Học viện Công nghệ Bưu chính Viễn thông" width={42} height={42} className="hidden size-[42px] lg:block" />
        </div>
        <nav className="flex shrink-0 items-center gap-1 sm:gap-2" aria-label="Tài khoản">
          <div className="hidden min-[461px]:block">
            <ThemeToggle />
          </div>
          <Button asChild variant="ghost" className="px-3 sm:px-4">
            <Link href="/login">Đăng nhập</Link>
          </Button>
          <Button asChild variant="ptit" className="px-3 sm:px-4">
            <Link href="/register">Đăng ký</Link>
          </Button>
        </nav>
      </header>

      <main>
        {/* ---------- Mở đầu ---------- */}
        <section className="grid items-center gap-8 pb-10 pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:pb-[70px] lg:pt-6" aria-labelledby="hero-title">
          <div>
            <span className="inline-flex -rotate-[1.5deg] items-center gap-2 rounded-full border-[1.5px] border-dashed border-ptit bg-sheet px-3.5 py-1 font-hand text-[17px] text-ptit-deep">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                <path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z" fill="#f2b705" stroke="#9b6c00" strokeWidth="1.2" strokeLinejoin="round" />
              </svg>
              Theo dõi dinh dưỡng thông minh
            </span>
            <h1 id="hero-title" className="h-display mb-4 mt-[18px] text-[clamp(36px,4.6vw,58px)]">
              Chụp một tấm ảnh, <span className="squiggle text-leaf-deep">biết ngay</span> bữa ăn của bạn có gì.
            </h1>
            <p className="max-w-[520px] text-[17.5px] text-ink-2">
              NutriVision AI nhận diện món ăn từ hình ảnh, tính calo và dinh dưỡng, giúp bạn đạt mục tiêu sức khỏe mỗi ngày.
            </p>
            <div className="mt-[26px] flex flex-wrap gap-3.5">
              <Button asChild size="lg" variant="ptit" className="max-sm:flex-[1_1_100%]">
                <Link href="/register">
                  Bắt đầu miễn phí <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="max-sm:flex-[1_1_100%]">
                <Link href="/login">Tôi đã có tài khoản</Link>
              </Button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-[22px] gap-y-2 text-[14.5px] text-ink-2">
              {["Giao diện tiếng Việt", "Bảng thực phẩm Việt Nam", "Bảo mật dữ liệu cá nhân"].map((t) => (
                <li key={t} className="flex items-center gap-1">
                  <span className="font-hand text-lg text-leaf" aria-hidden>
                    ✓
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative px-1.5 pt-2.5 lg:pb-[150px] lg:pl-[30px] lg:pr-0 lg:pt-0">
            <figure className="relative rotate-[1.6deg] rounded-[3px] bg-white px-2.5 pb-10 pt-2.5 shadow-lift dark:bg-[#efe8da]">
              <span className="tape" aria-hidden />
              <span className="tape tape-red tape-right" aria-hidden />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ptit-toa-nha-mau-nuoc.jpg"
                alt="Tranh màu nước tòa nhà Học viện Công nghệ Bưu chính Viễn thông"
                width={742}
                height={316}
                className="aspect-[742/316] w-full object-cover"
              />
              <figcaption className="absolute bottom-2 left-0 right-[18px] text-right font-hand text-[17px] text-[#4b473f]">PTIT · màu nước</figcaption>
            </figure>

            {/* tờ ghi chép minh họa – không chứa số liệu */}
            <div
              className="paper-card relative ml-auto -mt-10 max-w-[340px] -rotate-2 px-[18px] py-4 lg:absolute lg:bottom-0 lg:left-[-14px] lg:mt-0 lg:w-[330px]"
              aria-hidden
            >
              <span className="tape tape-green tape-left" />
              <div className="grid grid-cols-[96px_1fr] items-center gap-3.5">
                <div className="relative size-24">
                  <svg viewBox="0 0 92 92" className="size-24">
                    <circle cx="46" cy="46" r="38" fill="none" stroke="var(--track)" strokeWidth="9" />
                    <circle
                      cx="46"
                      cy="46"
                      r="38"
                      fill="none"
                      stroke="var(--leaf)"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray="170 239"
                      transform="rotate(-90 46 46)"
                      filter="url(#rough)"
                    />
                  </svg>
                  <span className="absolute inset-0 grid place-content-center text-center font-hand text-[15px] leading-tight text-ink-2">
                    calo
                    <br />
                    hôm nay
                  </span>
                </div>
                <div className="grid gap-1.5 text-[12.5px] text-ink-2">
                  {[
                    ["Đạm", "w-[70%]", "bg-orange"],
                    ["Tinh bột", "w-[55%]", "bg-yellow"],
                    ["Béo", "w-[40%]", "bg-blue"],
                  ].map(([l, w, c]) => (
                    <div key={l}>
                      {l}
                      <div className="mt-0.5 h-[7px] overflow-hidden rounded-[6px_3px_7px_3px] bg-track">
                        <span className={cn("pencil-fill block h-full rounded-[inherit]", w, c)} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t-[1.5px] border-dashed border-rule pt-2.5 text-[13px]">
                <span className="font-hand text-lg">Món ăn của bạn</span>
                <span className="rounded-full border border-water/40 bg-water-soft px-2 py-0.5 text-[11.5px] font-semibold text-info">AI nhận diện</span>
              </div>
            </div>

            <div className="stamp absolute bottom-10 right-2.5 hidden bg-sheet/90 lg:inline-grid" aria-hidden>
              <span>
                chụp<b>ẢNH</b>là xong!
              </span>
            </div>
          </div>
        </section>

        {/* ---------- Tính năng ---------- */}
        <section aria-labelledby="feat-title">
          <div className="mx-auto mb-[30px] max-w-[640px] text-center">
            <h2 id="feat-title" className="font-hand text-[clamp(28px,3.2vw,38px)] leading-tight">
              Mọi thứ bạn cần để <span className="squiggle">ăn uống khoa học</span>
            </h2>
            <p className="serif-note mt-2.5">Bốn tờ giấy nhớ dán trên bàn học – gói gọn những gì NutriVision làm cho bạn.</p>
          </div>
          <div className="grid gap-[26px] sm:grid-cols-2 xl:grid-cols-4">
            {FEATURES.map((f) => (
              <article key={f.title} className={cn("sticky-note px-5 pb-[18px] pt-[22px] sm:min-h-[190px]", f.tone, f.tilt)}>
                <span className="pin" aria-hidden />
                <svg viewBox="0 0 48 48" className="size-10" aria-hidden>
                  <g filter="url(#rough)">{f.icon}</g>
                </svg>
                <h3 className="mb-1.5 mt-2 font-hand text-[21px] font-normal">{f.title}</h3>
                <p className="text-sm text-ink-2">{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- Ba bước ---------- */}
        <section className="paper-card notebook punched mt-[60px] pb-[34px] pr-5 pt-[30px] sm:pr-8 lg:mt-[90px]" aria-labelledby="how-title">
          <div className="mb-[30px] max-w-[640px]">
            <h2 id="how-title" className="font-hand text-[clamp(28px,3.2vw,38px)] leading-tight">
              Hoạt động như thế nào?
            </h2>
            <p className="serif-note mt-2.5">Ba bước, chép lại từ trang vở của mình.</p>
          </div>
          <ol className="grid gap-[34px] lg:grid-cols-3 lg:gap-[30px]">
            <li className="grid content-start gap-2.5">
              <StepNumber n={1} turn={10} />
              <h3 className="font-hand text-2xl">Chụp ảnh bữa ăn</h3>
              <p className="text-ink-2">Chọn loại bữa và tải ảnh lên.</p>
              <div className="mt-1.5 lg:min-h-[150px]">
                <figure className="polaroid w-[150px]">
                  <span className="tape" aria-hidden />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/salad-mau-nuoc.jpg" alt="Tranh màu nước một bát salad" width={270} height={265} />
                  <figcaption>bữa trưa của bạn</figcaption>
                </figure>
              </div>
            </li>
            <li className="grid content-start gap-2.5">
              <StepNumber n={2} turn={120} />
              <h3 className="font-hand text-2xl">AI nhận diện</h3>
              <p className="text-ink-2">Xem kết quả, chỉnh sửa tên món, thành phần, khẩu phần.</p>
              <div className="mt-1.5 lg:min-h-[150px]">
                <ul className="grid w-full max-w-[270px] gap-1.5 rounded-xl border-[1.5px] border-rule bg-sheet px-3.5 py-3 text-[13.5px]" aria-label="Những gì bạn có thể chỉnh sau khi AI nhận diện">
                  <li className="justify-self-start rounded-full border border-water/40 bg-water-soft px-2 py-0.5 text-[11.5px] font-semibold text-info">AI gợi ý, bạn quyết định</li>
                  {["Tên món ăn", "Từng thành phần", "Khẩu phần (gam)"].map((t) => (
                    <li key={t} className="flex items-center justify-between gap-2 border-b border-dashed border-rule pb-1 last:border-0 last:pb-0">
                      <span>{t}</span>
                      <span className="font-hand text-base text-leaf-deep" aria-hidden>
                        ✓ sửa được
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
            <li className="grid content-start gap-2.5">
              <StepNumber n={3} turn={230} />
              <h3 className="font-hand text-2xl">Lưu và theo dõi</h3>
              <p className="text-ink-2">Dinh dưỡng được tính và cập nhật vào dashboard của bạn.</p>
              <div className="mt-1.5 flex items-center gap-4 lg:min-h-[150px] lg:items-start">
                <div className="stamp stamp-green" aria-hidden>
                  <span>
                    đã<b>LƯU</b>vào sổ
                  </span>
                </div>
                <p className="serif-note text-sm">Calo, đạm, tinh bột, béo được cộng vào trang hôm nay.</p>
              </div>
            </li>
          </ol>
        </section>

        {/* ---------- Lời mời ---------- */}
        <section
          className="paper-card mt-[60px] grid justify-items-center gap-[26px] px-5 py-[26px] text-center sm:grid-cols-[170px_minmax(0,1fr)] sm:justify-items-start sm:px-10 sm:py-[34px] sm:text-left lg:mt-[90px] xl:grid-cols-[220px_minmax(0,1fr)_auto] xl:items-center xl:gap-[34px]"
          aria-labelledby="cta-title"
        >
          <span className="tape" aria-hidden />
          <figure className="polaroid w-40 sm:w-[170px] xl:w-[200px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/salad-mau-nuoc.jpg" alt="" width={270} height={265} />
            <figcaption>bữa ăn đầu tiên?</figcaption>
          </figure>
          <div className="sm:self-center">
            <h2 id="cta-title" className="font-hand text-[30px] leading-tight sm:text-[34px]">
              Sẵn sàng bắt đầu hành trình khỏe mạnh?
            </h2>
            <p className="mb-5 mt-2.5 text-base text-ink-2">Đăng ký chỉ mất một phút. Bữa ăn đầu tiên của bạn đang chờ được ghi nhận.</p>
            <Button asChild size="lg">
              <Link href="/register">
                Tạo tài khoản miễn phí <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="stamp hidden xl:inline-grid" aria-hidden>
            <span>
              PTIT<b>2026</b>đồ án
            </span>
          </div>
        </section>
      </main>

      <p className="mt-[30px] text-center text-[13px] text-pencil">© NutriVision AI – Đồ án tốt nghiệp</p>
      <Signature />
    </div>
  );
}
