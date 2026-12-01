"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/shared/field";
import { PasswordInput } from "@/components/shared/password-input";
import { PasswordStrength } from "@/components/shared/password-strength";
import { authApi } from "@/lib/api/auth";
import { errorMessage } from "@/lib/api/errors";
import { applyFieldErrors } from "@/lib/forms";
import { registerSchema, type RegisterValues } from "./schemas";
import { StateIcon } from "./notice";

type PolicyTab = "terms" | "privacy";

export function RegisterForm() {
  const [doneEmail, setDoneEmail] = useState<string | null>(null);
  const [policy, setPolicy] = useState<PolicyTab | null>(null);
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { hoTen: "", email: "", matKhau: "", xacNhanMatKhau: "", dongYDieuKhoan: false },
  });
  const { register, handleSubmit, formState, watch, setValue } = form;
  const pw = watch("matKhau");

  const onSubmit = handleSubmit(async (v) => {
    try {
      const r = await authApi.register({ ...v, hoTen: v.hoTen.trim(), email: v.email.trim() });
      setDoneEmail(r.email);
    } catch (e) {
      if (!applyFieldErrors(form, e)) {
        if (typeof e === "object" && e && "code" in e && (e as { code: string }).code === "EMAIL_EXISTS") {
          form.setError("email", { type: "server", message: errorMessage(e) });
        } else toast.error(errorMessage(e));
      }
    }
  });

  if (doneEmail)
    return (
      <div className="grid justify-items-center gap-3 text-center" role="status">
        <StateIcon tone="ok" />
        <h2 className="font-hand text-[25px] leading-tight">Đăng ký thành công</h2>
        <p className="max-w-[360px] text-sm text-ink-2">
          Tài khoản <b className="break-all text-ink">{doneEmail}</b> đã sẵn sàng. Bạn có thể đăng nhập ngay bây giờ.
        </p>
        <Button asChild size="lg" className="mt-1 w-full">
          <Link href="/login">Đăng nhập ngay</Link>
        </Button>
      </div>
    );

  const e = formState.errors;
  return (
    <form onSubmit={onSubmit} className="grid gap-3.5" noValidate aria-label="Đăng ký">
      <Field label="Họ và tên" htmlFor="hoTen" error={e.hoTen?.message} required>
        <Input id="hoTen" autoComplete="name" placeholder="Nguyễn Văn A" aria-invalid={!!e.hoTen} {...register("hoTen")} />
      </Field>
      <Field label="Email" htmlFor="email" error={e.email?.message} required>
        <Input id="email" type="email" autoComplete="email" placeholder="ban@example.com" aria-invalid={!!e.email} {...register("email")} />
      </Field>
      <Field label="Mật khẩu" htmlFor="matKhau" error={e.matKhau?.message} required>
        <PasswordInput id="matKhau" autoComplete="new-password" placeholder="Tối thiểu 8 ký tự, có chữ và số" aria-invalid={!!e.matKhau} {...register("matKhau")} />
        <PasswordStrength password={pw} />
      </Field>
      <Field label="Xác nhận mật khẩu" htmlFor="xacNhanMatKhau" error={e.xacNhanMatKhau?.message} required>
        <PasswordInput id="xacNhanMatKhau" autoComplete="new-password" placeholder="Nhập lại mật khẩu" aria-invalid={!!e.xacNhanMatKhau} {...register("xacNhanMatKhau")} />
      </Field>
      <div>
        <div className="flex items-start gap-2">
          <Checkbox
            id="dongYDieuKhoan"
            checked={watch("dongYDieuKhoan")}
            onCheckedChange={(c) => setValue("dongYDieuKhoan", c === true, { shouldValidate: true })}
            aria-invalid={!!e.dongYDieuKhoan}
            className="mt-0.5"
          />
          <label htmlFor="dongYDieuKhoan" className="text-sm leading-snug text-ink-2">
            Tôi đồng ý với{" "}
            <button
              type="button"
              onClick={(ev) => { ev.preventDefault(); ev.stopPropagation(); setPolicy("terms"); }}
              className="font-semibold text-leaf-deep underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-star"
            >
              Điều khoản sử dụng
            </button>{" "}
            và{" "}
            <button
              type="button"
              onClick={(ev) => { ev.preventDefault(); ev.stopPropagation(); setPolicy("privacy"); }}
              className="font-semibold text-leaf-deep underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-star"
            >
              Chính sách bảo mật
            </button>{" "}
            của NutriVision AI.
          </label>
        </div>
        {e.dongYDieuKhoan && (
          <p role="alert" className="mt-1 text-[12.5px] font-semibold text-ptit">
            {e.dongYDieuKhoan.message}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" className="mt-1 w-full" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? "Đang tạo tài khoản…" : "Tạo tài khoản"}
      </Button>

      <Dialog open={!!policy} onOpenChange={(o) => !o && setPolicy(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              {policy === "privacy" ? "Chính sách bảo mật" : "Điều khoản sử dụng"}
            </DialogTitle>
            <DialogDescription>
              {policy === "privacy"
                ? "Cách NutriVision AI lưu trữ và bảo vệ dữ liệu cá nhân của bạn."
                : "Quy định và lưu ý khi sử dụng hệ thống theo dõi dinh dưỡng NutriVision AI."}
            </DialogDescription>
          </DialogHeader>
          {policy === "privacy" ? (
            <ul className="space-y-2.5 text-sm leading-relaxed text-ink-2">
              <li>
                <b className="text-ink">Dữ liệu thu thập:</b> Họ tên, email, thông số thể trạng (chiều cao, cân nặng, mức vận động), nhật ký bữa ăn, ảnh món ăn và lịch sử cân nặng do bạn chủ động nhập.
              </li>
              <li>
                <b className="text-ink">Mục đích sử dụng:</b> Tính toán chỉ số BMI, BMR, TDEE, tổng hợp dinh dưỡng theo ngày và đưa ra gợi ý phù hợp với mục tiêu cá nhân của bạn.
              </li>
              <li>
                <b className="text-ink">Quyền riêng tư:</b> Mật khẩu được băm an toàn. Quản trị viên hệ thống chỉ xem số liệu thống kê tổng hợp ẩn danh, không truy cập ảnh, bữa ăn hay hồ sơ chi tiết của người dùng.
              </li>
              <li>
                <b className="text-ink">Kiểm soát dữ liệu:</b> Bạn có thể chỉnh sửa hồ sơ, xóa bữa ăn hoặc xóa bản ghi cân nặng bất kỳ lúc nào.
              </li>
            </ul>
          ) : (
            <ul className="space-y-2.5 text-sm leading-relaxed text-ink-2">
              <li>
                <b className="text-ink">Tính chất tham khảo:</b> Kết quả nhận diện món ăn bằng AI và các chỉ số dinh dưỡng (calo, macro, BMR, TDEE) chỉ mang tính hỗ trợ theo dõi, không thay thế chẩn đoán hay tư vấn y khoa chuyên môn.
              </li>
              <li>
                <b className="text-ink">Xác nhận dữ liệu:</b> Người dùng tự kiểm tra và điều chỉnh lại món ăn, khẩu phần trước khi xác nhận lưu vào nhật ký.
              </li>
              <li>
                <b className="text-ink">Trách nhiệm tài khoản:</b> Bạn chịu trách nhiệm bảo mật thông tin đăng nhập và không tải lên hình ảnh vi phạm pháp luật hoặc không liên quan đến mục đích sử dụng hệ thống.
              </li>
            </ul>
          )}
          <DialogFooter>
            <Button type="button" onClick={() => setPolicy(null)}>
              Đã hiểu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}
