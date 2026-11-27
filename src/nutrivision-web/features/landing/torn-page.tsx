import { Logo } from "@/components/shared/logo";
import { Signature } from "@/components/layout/signature";
import { cn } from "@/lib/utils";

/** Mép dưới răng cưa như trang giấy bị xé khỏi sổ. */
const TORN_EDGE = (() => {
  const dips = [5, 14, 2, 14, 6, 14, 0, 14, 1, 14, 1, 14, 5, 14, 0, 14, 3, 14, 0, 14, 1, 14, 6, 14, 6, 14, 1, 14, 3, 14, 1, 14, 6, 14];
  const pts = dips.map((d, i) => `${(100 - (i + 1) * (100 / 34)).toFixed(2)}% calc(100% - ${d}px)`);
  return `polygon(0 0, 100% 0, 100% calc(100% - 14px), ${pts.join(", ")}, 0 calc(100% - 14px))`;
})();

/** Khung trang lỗi/404: đầu trang có logo, giữa là trang vở bị xé kèm giấy nhớ, cuối là chữ ký. */
export function TornPage({
  art,
  artNote,
  title,
  description,
  actions,
  sticky,
  stickyTone,
  role,
}: {
  art: React.ReactNode;
  artNote: React.ReactNode;
  title: string;
  description: React.ReactNode;
  actions: React.ReactNode;
  sticky?: { title: string; body: React.ReactNode };
  stickyTone?: "sticky-blue" | "sticky-pink" | "sticky-green";
  role?: "alert";
}) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1180px] flex-col px-4 pb-6 md:px-6">
      <header className="flex items-center gap-3.5 py-4 md:py-[18px]">
        <Logo />
        <span className="hidden h-[34px] w-0.5 rounded-sm bg-ptit/30 lg:block" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/ptit-logo.png" alt="Logo Học viện Công nghệ Bưu chính Viễn thông" width={42} height={42} className="hidden size-[42px] lg:block" />
      </header>
      <main className="grid flex-1 place-items-center pb-8 pt-5">
        <div className="relative w-full max-w-[760px]">
          <span className="tape tape-left z-[2]" aria-hidden />
          <span className="tape tape-red tape-right z-[2]" aria-hidden />
          <section
            role={role}
            aria-labelledby="torn-title"
            className="notebook punched relative rounded-t-[4px] pb-14 pr-5 pt-[30px] drop-shadow-[0_10px_14px_rgba(80,60,30,.18)] sm:pb-16 sm:pl-24 sm:pr-12 sm:pt-10 dark:drop-shadow-[0_10px_14px_rgba(0,0,0,.5)]"
            style={{ clipPath: TORN_EDGE }}
          >
            <div className="flex flex-wrap items-center gap-[22px]">
              <div className="motion-safe:animate-float">{art}</div>
              <span className="serif-note">{artNote}</span>
            </div>
            <h1 id="torn-title" className="mb-2 mt-2.5 font-hand text-[28px] leading-tight sm:text-[34px]">
              {title}
            </h1>
            <div className="mb-[22px] max-w-[470px] text-base text-ink-2">{description}</div>
            <div className="flex flex-wrap gap-3">{actions}</div>
          </section>
          {sticky && (
            <aside
              className={cn(
                "sticky-note relative z-[3] mx-2.5 -mt-5 ml-auto max-w-[300px] rotate-2 lg:absolute lg:-right-10 lg:top-10 lg:m-0 lg:w-[210px] lg:rotate-[4deg]",
                stickyTone,
              )}
            >
              <span className="pin" aria-hidden />
              <h2 className="mb-1.5 mt-0.5 font-hand text-lg">{sticky.title}</h2>
              <div className="text-[13px]">{sticky.body}</div>
            </aside>
          )}
        </div>
      </main>
      <Signature />
    </div>
  );
}
