"use client";

/** Lỗi ở tầng gốc: không có CSS của ứng dụng nên tự mang kiểu "trang giấy" tối giản. */
const CSS = `
:root { --paper:#fbf7f0; --sheet:#fffdf8; --ink:#2a2823; --ink-2:#4b473f; --rule:#e8dfd0; --ptit:#c8102e; --leaf:#3f8a4a; --leaf-deep:#23592f; --grid:#e3dcf0; }
@media (prefers-color-scheme: dark) { :root { --paper:#1c1a17; --sheet:#22201c; --ink:#efe8da; --ink-2:#d4ccbc; --rule:#3a352e; --ptit:#ef5a6f; --leaf:#7cbf74; --leaf-deep:#3d6b37; --grid:#2d2a35; } }
* { box-sizing: border-box; }
body { margin:0; min-height:100dvh; display:grid; place-items:center; padding:16px; background:var(--paper); color:var(--ink); font-family:"Be Vietnam Pro", system-ui, "Segoe UI", Arial, sans-serif; }
main { position:relative; width:min(520px,100%); background-color:var(--sheet); background-image:linear-gradient(90deg, transparent 40px, color-mix(in srgb, var(--ptit) 45%, transparent) 40px 42px, transparent 42px), repeating-linear-gradient(0deg, transparent 0 31px, var(--grid) 31px 32px); border:1.5px solid var(--rule); border-radius:16px 12px 18px 13px / 13px 17px 12px 16px; padding:32px 24px 28px 60px; box-shadow:0 10px 24px -14px rgba(80,60,30,.35); }
main::before { content:""; position:absolute; top:-11px; left:50%; width:92px; height:24px; background:rgba(242,183,5,.32); transform:translateX(-50%) rotate(-3deg); }
h1 { font-family:"Pangolin","Comic Sans MS",cursive; font-weight:400; font-size:30px; line-height:1.2; margin:0 0 8px; }
p { color:var(--ink-2); margin:0 0 20px; line-height:1.55; }
button { font:inherit; font-weight:700; padding:10px 20px; border:0; border-radius:12px 14px 11px 15px; background:var(--leaf); color:#fff; box-shadow:0 3px 0 var(--leaf-deep); cursor:pointer; }
@media (prefers-color-scheme: dark) { button { color:#14200f; } }
button:focus-visible { outline:3px solid #f2b705; outline-offset:2px; }
`;

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="vi">
      <head>
        <title>Đã có lỗi nghiêm trọng | NutriVision AI</title>
        <style>{CSS}</style>
      </head>
      <body>
        <main role="alert">
          <h1>Đã có lỗi nghiêm trọng</h1>
          <p>Vui lòng tải lại trang. Nếu lỗi vẫn còn, hãy quay lại sau ít phút.</p>
          <button type="button" onClick={reset}>
            Thử lại
          </button>
        </main>
      </body>
    </html>
  );
}
