import { mealTypeEmoji, MEAL_TYPES, MACRO_COLORS } from "@/lib/meal";
import { isOverTarget } from "@/lib/nutrition";
import type { Dashboard } from "@/types/api";

export const SHARE_W = 1080;
export const SHARE_H = 1350;

/** Bảng màu "sổ tay PTIT" cố định cho ảnh xuất (ảnh luôn là giấy sáng, không phụ thuộc chế độ tối). */
const C = {
  paper: "#fbf7f0",
  sheet: "#fffdf8",
  ink: "#2a2823",
  ink2: "#4b473f",
  pencil: "#7d776b",
  rule: "#e8dfd0",
  grid: "#e3dcf0",
  gridStrong: "#cfc4e6",
  ptit: "#c8102e",
  leaf: "#3f8a4a",
  leafDeep: "#23592f",
  track: "#efe7d8",
  tape: "rgba(242, 183, 5, 0.32)",
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const vn = (n: number, d = 0) => n.toLocaleString("vi-VN", { maximumFractionDigits: d });

/** Thanh tô "bút chì": màu nền + các vạch chéo trắng mờ. */
function pencilBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.save();
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = "rgba(255,255,255,0.32)";
  ctx.lineWidth = 5;
  for (let i = -h; i < w + h; i += 12) {
    ctx.beginPath();
    ctx.moveTo(x + i, y + h);
    ctx.lineTo(x + i + h, y);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Vẽ thẻ tổng kết ngày (1080×1350, tỷ lệ 4:5 hợp mạng xã hội) bằng Canvas 2D theo phong cách trang vở PTIT:
 * giấy kem ô li, lề đỏ, chữ viết tay, vòng calo, ba thanh đạm/tinh bột/béo tô bút chì, các bữa đã ăn, con dấu chuỗi ngày.
 */
export function drawShareCard(canvas: HTMLCanvasElement, d: Dashboard, opts: { streak?: number; name?: string; font: string; hand?: string }) {
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const F = (w: number, size: number) => `${w} ${size}px ${opts.font}`;
  const H = (size: number) => `400 ${size}px ${opts.hand || opts.font}`;

  // Nền giấy + trang vở ô li
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  const px = 48, py = 48, pw = SHARE_W - 96, ph = SHARE_H - 96;
  ctx.save();
  ctx.shadowColor = "rgba(80,60,30,0.18)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = C.sheet;
  roundRect(ctx, px, py, pw, ph, 26);
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, px, py, pw, ph, 26);
  ctx.clip();
  for (let y = py + 8; y < py + ph; y += 8) {
    ctx.fillStyle = (y - py) % 48 === 0 ? C.gridStrong : C.grid;
    ctx.fillRect(px, y, pw, (y - py) % 48 === 0 ? 2 : 1);
  }
  ctx.fillStyle = "rgba(200,16,46,0.45)";
  ctx.fillRect(px + 92, py, 3, ph);
  ctx.restore();
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 26);
  ctx.stroke();

  // Băng keo
  ctx.save();
  ctx.translate(SHARE_W / 2, py + 2);
  ctx.rotate(-0.05);
  ctx.fillStyle = C.tape;
  ctx.fillRect(-110, -22, 220, 46);
  ctx.restore();

  const left = px + 130;
  const right = px + pw - 60;

  // Tiêu đề
  ctx.fillStyle = C.ink;
  ctx.font = H(64);
  ctx.fillText("Sổ tay dinh dưỡng", left, 190);
  const [y, m, dd] = d.ngay.split("-");
  ctx.font = H(34);
  ctx.fillStyle = C.pencil;
  ctx.fillText(`${opts.name ? opts.name + " · " : ""}ngày ${dd}/${m}/${y}`, left, 245);
  // gạch chân đỏ vẽ tay
  ctx.strokeStyle = C.ptit;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(left, 212);
  ctx.bezierCurveTo(left + 120, 202, left + 260, 220, left + 400, 208);
  ctx.stroke();

  // Con dấu chuỗi ngày
  if (opts.streak && opts.streak > 0) {
    ctx.save();
    ctx.translate(right - 90, 200);
    ctx.rotate(-0.21);
    ctx.globalAlpha = 0.88;
    ctx.strokeStyle = C.ptit;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = C.ptit;
    ctx.textAlign = "center";
    ctx.font = H(24);
    ctx.fillText("chuỗi", 0, -30);
    ctx.font = H(40);
    ctx.fillText(`${opts.streak} ngày`, 0, 14);
    ctx.font = H(24);
    ctx.fillText("liên tiếp", 0, 50);
    ctx.restore();
    ctx.textAlign = "left";
  }

  // Vòng calo
  const cx = left + 170, cy = 480, r = 150, lw = 30;
  const pct = d.mucTieuCalo > 0 ? d.homNay.calo / d.mucTieuCalo : 0;
  ctx.lineCap = "round";
  ctx.lineWidth = lw;
  ctx.strokeStyle = C.track;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  if (pct > 0) {
    ctx.strokeStyle = isOverTarget(d.homNay.calo, d.mucTieuCalo) ? C.ptit : C.leaf;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(pct, 1));
    ctx.stroke();
  }
  ctx.textAlign = "center";
  ctx.fillStyle = C.ink;
  ctx.font = H(92);
  ctx.fillText(vn(d.homNay.calo), cx, cy + 22);
  ctx.font = F(500, 26);
  ctx.fillStyle = C.pencil;
  ctx.fillText(`/ ${vn(d.mucTieuCalo)} kcal`, cx, cy + 64);
  ctx.textAlign = "left";

  // Thanh macro bên phải vòng
  const bx = cx + r + 70, bw = right - bx;
  const macros: [string, number, number, string][] = [
    ["Chất đạm", d.homNay.chatDam, d.mucTieuMacro.chatDam, MACRO_COLORS.chatDam],
    ["Tinh bột", d.homNay.tinhBot, d.mucTieuMacro.tinhBot, MACRO_COLORS.tinhBot],
    ["Chất béo", d.homNay.chatBeo, d.mucTieuMacro.chatBeo, MACRO_COLORS.chatBeo],
  ];
  let by = 380;
  for (const [label, val, target, color] of macros) {
    ctx.fillStyle = C.ink;
    ctx.font = H(32);
    ctx.fillText(label, bx, by);
    ctx.textAlign = "right";
    ctx.fillStyle = C.ink2;
    ctx.font = F(600, 24);
    ctx.fillText(`${vn(val, 1)} / ${vn(target)} g`, right, by);
    ctx.textAlign = "left";
    ctx.fillStyle = C.paper;
    roundRect(ctx, bx, by + 16, bw, 22, 11);
    ctx.fill();
    ctx.strokeStyle = C.rule;
    ctx.lineWidth = 2;
    ctx.stroke();
    const ratio = Math.min(target > 0 ? val / target : 0, 1);
    if (ratio > 0) pencilBar(ctx, bx, by + 16, Math.max(22, bw * ratio), 22, color);
    by += 100;
  }
  ctx.font = F(500, 24);
  ctx.fillStyle = C.pencil;
  ctx.fillText(`Đã nạp ${vn(d.homNay.phanTramMucTieu)}% mục tiêu`, bx, by);

  // Các bữa đã ăn
  let my = 760;
  ctx.fillStyle = C.ink;
  ctx.font = H(44);
  ctx.fillText("Bữa ăn hôm nay", left, my);
  my += 70;
  for (const t of MEAL_TYPES) {
    const meals = d.buaAnHomNay.filter((x) => x.loaiBuaAn === t.value);
    if (!meals.length) continue;
    const names = meals.map((x) => x.tenMonAn).join(", ");
    const kcal = meals.reduce((s, x) => s + x.tongDinhDuong.calo, 0);
    ctx.font = H(34);
    ctx.fillStyle = C.ink;
    let text = `${mealTypeEmoji(t.value)} ${names}`;
    while (ctx.measureText(text).width > right - left - 200 && text.length > 4) text = text.slice(0, -2) + "…";
    ctx.fillText(text, left, my);
    ctx.textAlign = "right";
    ctx.fillStyle = C.leafDeep;
    ctx.font = F(700, 28);
    ctx.fillText(`${vn(kcal)} kcal`, right, my);
    ctx.textAlign = "left";
    my += 64;
    if (my > SHARE_H - 170) break;
  }
  if (!d.buaAnHomNay.length) {
    ctx.font = H(32);
    ctx.fillStyle = C.pencil;
    ctx.fillText("Chưa ghi nhận bữa ăn nào.", left, my);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = C.pencil;
  ctx.font = F(500, 24);
  ctx.fillText("NutriVision AI · Học viện Công nghệ Bưu chính Viễn thông", SHARE_W / 2, SHARE_H - 92);
  ctx.textAlign = "left";
}
