---
paths:
  - "src/nutrivision-web/**"
---

# Quy tắc frontend (Next.js 15, TypeScript strict, Tailwind v4, shadcn/ui)

## Cấu trúc
- `app/` chỉ chứa route (page.tsx mỏng, có `metadata.title` tiếng Việt) → gọi component trong `features/<khu-vuc>/`.
- `features/<khu-vuc>/` chứa màn hình và component riêng của khu vực; component dùng chung đặt ở `components/shared/`; component shadcn ở `components/ui/` (không sửa tùy tiện).
- Gọi API **chỉ** qua `lib/api/*.ts` (hàm `api<T>()` đã xử lý token, refresh, envelope, lỗi). Type khớp backend đặt trong `types/api.ts`.
- Dữ liệu server dùng TanStack Query qua hook trong `hooks/use-api.ts`; khóa cache khai báo trong `qk`. Sau khi ghi dữ liệu phải `invalidateQueries` đúng các khóa bị ảnh hưởng (`dashboard`, `meals`, `report`, `suggestions`, `weight`, `water`, `profile`…).
- Form: react-hook-form + zod (schema trong `features/*/schemas.ts`), thông báo lỗi tiếng Việt khớp ràng buộc backend; lỗi trường từ server gắn bằng `applyFieldErrors`.
- Thông báo: `toast` của `sonner`; nội dung lỗi lấy bằng `errorMessage(e)` từ `lib/api/errors.ts`.

## Giao diện
- Màu dùng **token theo theme** (`bg-card`, `text-muted-foreground`, `text-warn`, `text-danger-strong`, `text-info`, `text-violet`, `bg-track`, `bg-brand-50`…). Không hardcode mã màu hex cho chữ/nền (trừ màu thương hiệu cố định trong gradient). Mọi thay đổi phải đẹp ở **cả chế độ sáng và tối**.
- Phong cách **"Sổ tay dinh dưỡng PTIT"** (mock-up gốc: `mockup/`, không đưa lên git): giấy kem, mực, đỏ PTIT, vàng ngôi sao. Dùng token `paper/sheet/ink/pencil/rule/ptit/star/leaf/water/sticky*` và lớp có sẵn trong `app/globals.css`: `.h-page`/`.h-card` (chữ viết tay `font-hand`), `.serif-note`, `.squiggle`, `.paper-card`, `.notebook`+`.punched`, `.tape`, `.polaroid`, `.sticky-note`, `.stamp`, `.pencil-fill`. **Không** dùng gradient bóng bẩy, kính mờ (`backdrop-blur`), bóng đổ kiểu SaaS. Polaroid chỉ chứa ảnh món thật của người dùng; ảnh trang trí chỉ lấy từ `public/images/`.
- Màu theo loại bữa lấy từ `MEAL_THEME` / `MealTypeBadge` trong `lib/meal.ts`; màu dinh dưỡng từ `MACRO_COLORS`.
- Responsive từ 360 px; trên mobile dùng `BottomNav`. Không để cuộn ngang trang.
- Khả năng truy cập: nút chỉ có icon phải có `aria-label`; biểu đồ có `role="img"` + `aria-label`; trạng thái tải dùng `Skeleton`; trạng thái rỗng dùng `EmptyState` với hình minh họa phù hợp; tôn trọng `prefers-reduced-motion`.
- Chữ hiển thị tiếng Việt có dấu, giọng thân thiện; số định dạng `vi-VN` (`fmt()` trong `lib/meal.ts`).
- Không hiển thị dữ liệu giả; khi chưa có dữ liệu thì hiện trạng thái rỗng có hướng dẫn hành động.

## Kiểm tra trước khi báo xong
`npm run lint && npm run typecheck && npm test`, và chạy thật trên trình duyệt (sáng + tối, desktop + 400 px).
