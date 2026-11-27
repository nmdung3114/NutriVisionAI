/** Chân trang "ký tên" – dấu ấn của đồ án tốt nghiệp PTIT. */
export function Signature() {
  return (
    <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-rule pt-[18px] text-[13px] text-pencil">
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/ptit-logo.png" alt="" width={34} height={34} className="size-[34px]" />
        <span>
          NutriVision AI · Đồ án tốt nghiệp <i>“Xây dựng nền tảng dữ liệu cho hệ thống NutriVisionAI”</i>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span>thực hiện bởi</span>
        <span className="font-hand text-xl text-ink-2">Nguyễn Mạnh Dũng</span>
      </div>
    </footer>
  );
}
