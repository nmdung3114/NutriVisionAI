/* NutriVision · Sổ tay dinh dưỡng PTIT
   Dựng phần khung chung (thanh bên, thanh trên, thanh dưới điện thoại, chữ ký) theo
   <body data-page="..." data-role="user|admin"> và vài tương tác nhỏ. */

const I = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  camera: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.6"/>',
  book: '<path d="M4 5.5c2.5-1 5.5-1 8 .8 2.5-1.8 5.5-1.8 8-.8V19c-2.5-1-5.5-1-8 .8-2.5-1.8-5.5-1.8-8-.8z"/><path d="M12 6.3v13.5"/>',
  chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M7.5 16l3.5-4.5 3 2.5 5-7"/>',
  scale: '<path d="M5 20h14l-1.5-11h-11z"/><circle cx="12" cy="6" r="2.2"/><path d="M12 14l2-2.5"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.3 7.5-5.3s6.1 1.7 7.5 5.3"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  users: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c1-3 3.1-4.4 5.5-4.4s4.5 1.4 5.5 4.4"/><path d="M15.5 6.2a3 3 0 0 1 0 5.6M17.5 14.8c1.5.6 2.5 1.9 3 4.2"/>',
  log: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M15 3.5V7h3.5"/><path d="M9 11h6M9 14.5h6M9 18h4"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  logout: '<path d="M14 4.5H6v15h8"/><path d="M11 12h9M17 8.5l3.5 3.5-3.5 3.5"/>',
};
const svg = (k, extra = "") =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${I[k]}</svg>`;
window.NV = { svg, icons: I };

const BRAND = `
  <a class="brand" href="tong-quan.html" aria-label="NutriVision – về trang tổng quan">
    <svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 38C8 20 20 8 41 7c1 21-11 33-29 33" fill="#8fc45a" stroke="#23592f" stroke-width="2" stroke-linejoin="round"/>
      <path d="M12 36C20 27 27 20 37 12" fill="none" stroke="#23592f" stroke-width="2" stroke-linecap="round"/>
      <path d="m35 27 2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7z" fill="#f2b705" stroke="#9b6c00" stroke-width="1" stroke-linejoin="round"/>
    </svg>
    <span><span class="brand-name">Nutri<b>Vision</b></span><span class="brand-sub">sổ tay dinh dưỡng · PTIT</span></span>
  </a>`;

const USER_NAV = [
  ["tong-quan", "Tổng quan hôm nay", "home"],
  ["them-bua-an", "Ghi bữa ăn", "camera"],
  ["lich-su", "Nhật ký ăn uống", "book"],
  ["bao-cao", "Báo cáo", "chart"],
  ["can-nang-nuoc", "Cân nặng & nước", "scale"],
  ["ho-so", "Hồ sơ của mình", "user"],
];
const ADMIN_NAV = [
  ["quan-tri-thong-ke", "Thống kê hệ thống", "shield"],
  ["quan-tri-nguoi-dung", "Người dùng", "users"],
  ["quan-tri-nhat-ky", "Nhật ký hệ thống", "log"],
];
// trang con thuộc mục nào (để tô sáng menu)
const PARENT = { "hieu-chinh": "them-bua-an", "chi-tiet-bua-an": "lich-su" };

function buildShell() {
  const body = document.body;
  const page = body.dataset.page;
  const role = body.dataset.role || "user";
  const current = PARENT[page] || page;
  const link = ([id, label, icon]) =>
    `<a href="${id}.html" ${id === current ? 'aria-current="page"' : ""}>${svg(icon)}<span>${label}</span></a>`;

  const side = document.getElementById("side");
  if (side) {
    side.innerHTML = `
      ${BRAND}
      <nav class="nav" aria-label="Điều hướng chính">
        ${role === "admin"
          ? `<div class="nav-label">Bàn quản trị</div>${ADMIN_NAV.map(link).join("")}<div class="nav-label">Xem như người dùng</div>${link(USER_NAV[0])}`
          : `<div class="nav-label">Sổ tay của mình</div>${USER_NAV.map(link).join("")}`}
      </nav>
      <div class="side-foot">
        ${role === "admin" ? "" : `
        <div class="sticky green" style="transform:rotate(1.5deg)">
          <span class="pin"></span>
          <h4>Mẹo hôm nay</h4>
          <span class="small">Chụp món ăn ngay khi dọn ra, đủ sáng và thấy rõ cả đĩa – AI đoán chuẩn hơn hẳn.</span>
        </div>`}
        <div class="school-card">
          <img src="assets/img/ptit-logo.png" alt="Logo Học viện Công nghệ Bưu chính Viễn thông">
          <div class="t"><b>Học viện Công nghệ<br>Bưu chính Viễn thông</b><br>Đồ án tốt nghiệp 2026</div>
        </div>
      </div>`;
  }

  const top = document.getElementById("topbar");
  if (top) {
    const isAdmin = role === "admin";
    const mark = BRAND.match(/<svg class="brand-mark"[\s\S]*?<\/svg>/)[0].replace('class="brand-mark"', "");
    top.innerHTML = `
      <a class="m-brand" href="tong-quan.html" aria-label="NutriVision">${mark}<span>Nutri<b>Vision</b></span></a>
      <label class="search">${svg("search")}<span class="sr-only">Tìm kiếm</span>
        <input placeholder="${isAdmin ? "Tìm người dùng, nhật ký…" : "Tìm món đã ăn, ví dụ “phở bò”…"}"></label>
      <span class="spacer"></span>
      <button class="icon-btn" type="button" aria-label="Đổi giao diện sáng/tối">${svg("sun")}</button>
      <button class="icon-btn" type="button" aria-label="Thông báo" data-toast="Nhắc giờ ăn: đến giờ bữa tối rồi, chụp món ăn nhé!">${svg("bell")}<span class="dot"></span></button>
      <a class="me" href="${isAdmin ? "quan-tri-thong-ke.html" : "ho-so.html"}">
        <span class="avatar">${isAdmin ? "QT" : "MD"}</span>
        <span><b>${isAdmin ? "Trần Quản Trị" : "Nguyễn Mạnh Dũng"}</b><small>${isAdmin ? "Quản trị viên" : "Sinh viên PTIT"}</small></span>
      </a>`;
  }

  const sig = document.getElementById("signature");
  if (sig) {
    sig.innerHTML = `
      <div class="row"><img src="assets/img/ptit-logo.png" alt=""><span>NutriVision AI · Đồ án tốt nghiệp <i>“Xây dựng nền tảng dữ liệu cho hệ thống NutriVisionAI”</i></span></div>
      <div class="row"><span>thực hiện bởi</span><span class="sign">Nguyễn Mạnh Dũng</span></div>`;
  }

  const bottom = document.getElementById("bottomNav");
  if (bottom && role === "admin") {
    bottom.classList.add("admin");
    bottom.setAttribute("aria-label", "Điều hướng quản trị");
    bottom.innerHTML = [["quan-tri-thong-ke", "Thống kê", "shield"], ["quan-tri-nguoi-dung", "Người dùng", "users"], ["quan-tri-nhat-ky", "Nhật ký", "log"], ["tong-quan", "Trang dùng", "home"]]
      .map(([id, label, icon]) => `<a href="${id}.html" ${id === current ? 'aria-current="page"' : ""}>${svg(icon)}<span>${label}</span></a>`).join("");
  }
  if (bottom && role !== "admin") {
    const b = (id, label, icon) => `<a href="${id}.html" ${id === current ? 'aria-current="page"' : ""}>${svg(icon)}<span>${label}</span></a>`;
    bottom.setAttribute("aria-label", "Điều hướng nhanh");
    bottom.innerHTML = `${b("tong-quan", "Hôm nay", "home")}${b("lich-su", "Nhật ký", "book")}
      <a href="them-bua-an.html" class="cam" aria-label="Ghi bữa ăn">${svg("camera")}</a>
      ${b("bao-cao", "Báo cáo", "chart")}${b("ho-so", "Hồ sơ", "user")}`;
  }
}

/* ---------- tương tác nhỏ ---------- */
function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.innerHTML = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 3200);
}
window.NV.toast = toast;

document.addEventListener("click", (e) => {
  const tBtn = e.target.closest("[data-toast]");
  if (tBtn) toast(tBtn.dataset.toast);

  // tab: <div class="tabs" data-tabs> <button data-tab="a">…</button> … và các [data-panel="a"]
  const tab = e.target.closest("[data-tabs] [data-tab]");
  if (tab) {
    const box = tab.closest("[data-tabs]");
    const scope = box.parentElement;
    box.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b === tab)));
    scope.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
    if (tab.dataset.hash !== undefined) history.replaceState(null, "", "#" + tab.dataset.tab);
  }

  // nhóm nút chọn một: <div class="seg" data-seg> <button>…
  const seg = e.target.closest("[data-seg] button");
  if (seg) seg.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === seg)));

  // hộp thoại
  const open = e.target.closest("[data-open]");
  if (open) document.getElementById(open.dataset.open)?.classList.add("open");
  if (e.target.closest("[data-close]") || e.target.classList.contains("dialog-backdrop"))
    e.target.closest(".dialog-backdrop")?.classList.remove("open");
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.querySelectorAll(".dialog-backdrop.open").forEach((d) => d.classList.remove("open"));
});

buildShell();

// mở đúng tab theo #hash (vd ho-so.html#nhac-nho)
const hashTab = location.hash && document.querySelector(`[data-tabs] [data-tab="${location.hash.slice(1)}"]`);
if (hashTab) hashTab.click();
