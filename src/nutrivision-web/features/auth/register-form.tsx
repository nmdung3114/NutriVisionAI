"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/shared/field";
import { PasswordInput } from "@/components/shared/password-input";
import { PasswordStrength } from "@/components/shared/password-strength";
import { authApi } from "@/lib/api/auth";
import { errorMessage } from "@/lib/api/errors";
import { applyFieldErrors } from "@/lib/forms";
import { registerSchema, type RegisterValues } from "./schemas";
import { ResendVerificationForm } from "./resend-verification-form";
import { NoteBlock, StateIcon } from "./notice";

export function RegisterForm() {
  const [done, setDone] = useState<{ email: string; emailDaGui: boolean } | null>(null);
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { hoTen: "", email: "", matKhau: "", xacNhanMatKhau: "", dongYDieuKhoan: false },
  });
  const { register, handleSubmit, formState, watch, setValue } = form;
  const pw = watch("matKhau");

  const onSubmit = handleSubmit(async (v) => {
    try {
      const r = await authApi.register({ ...v, hoTen: v.hoTen.trim(), email: v.email.trim() });
      setDone(r);
    } catch (e) {
      if (!applyFieldErrors(form, e)) {
        if (typeof e === "object" && e && "code" in e && (e as { code: string }).code === "EMAIL_EXISTS") {
          form.setError("email", { type: "server", message: errorMessage(e) });
        } else toast.error(errorMessage(e));
      }
    }
  });

  if (done)
    return (
      <div className="grid justify-items-center gap-2.5 text-center" role="status">
        <StateIcon tone={done.emailDaGui ? "ok" : "warn"} />
        <h2 className="font-hand text-[25px] leading-tight">Kiểm tra hộp thư của bạn</h2>
        <p className="max-w-[360px] text-sm text-ink-2">
          {done.emailDaGui ? (
            <>
              Chúng tôi đã gửi liên kết xác thực tới <b className="break-all text-ink">{done.email}</b>. Bấm vào liên kết để kích hoạt tài khoản.
            </>
          ) : (
            <>Tài khoản đã được tạo nhưng chưa gửi được email xác thực. Hãy bấm gửi lại bên dưới.</>
          )}
        </p>
        <NoteBlock title="Chưa thấy thư?" className="mt-1 w-full">
          <ResendVerificationForm defaultEmail={done.email} />
        </NoteBlock>
        <Link href="/login" className="mt-1 text-sm font-bold text-leaf-deep underline-offset-4 hover:underline">
          Quay lại đăng nhập
        </Link>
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
            Tôi đồng ý với <span className="font-semibold text-leaf-deep">Điều khoản sử dụng</span> và <span className="font-semibold text-leaf-deep">Chính sách bảo mật</span> của NutriVision AI.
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
    </form>
  );
}
