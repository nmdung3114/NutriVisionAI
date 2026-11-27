"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/shared/field";
import { PasswordInput } from "@/components/shared/password-input";
import { PasswordStrength } from "@/components/shared/password-strength";
import { authApi } from "@/lib/api/auth";
import { ApiError, errorHint, errorMessage } from "@/lib/api/errors";
import { applyFieldErrors } from "@/lib/forms";
import { resetSchema, type ResetValues } from "./schemas";
import { Notice } from "./notice";

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [tokenError, setTokenError] = useState<ApiError | null>(null);
  const form = useForm<ResetValues>({ resolver: zodResolver(resetSchema), defaultValues: { matKhauMoi: "", xacNhanMatKhau: "" } });
  const { register, handleSubmit, formState, watch } = form;

  const onSubmit = handleSubmit(async (v) => {
    setTokenError(null);
    try {
      await authApi.resetPassword({ token, ...v });
      toast.success("Đặt lại mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới.");
      router.replace("/login");
    } catch (e) {
      if (applyFieldErrors(form, e)) return;
      if (e instanceof ApiError && ["TOKEN_INVALID", "TOKEN_EXPIRED", "TOKEN_USED"].includes(e.code)) setTokenError(e);
      else toast.error(errorMessage(e));
    }
  });

  if (!token || tokenError)
    return (
      <div className="grid gap-4">
        <Notice tone="err" role="alert" title={tokenError ? errorMessage(tokenError) : "Liên kết không hợp lệ"}>
          {tokenError ? errorHint(tokenError.code) : "Thiếu mã đặt lại mật khẩu trong liên kết."}
        </Notice>
        <Button asChild size="lg" variant="ptit" className="w-full">
          <Link href="/forgot-password">Yêu cầu liên kết mới</Link>
        </Button>
      </div>
    );

  const e = formState.errors;
  return (
    <form onSubmit={onSubmit} className="grid gap-3.5" noValidate aria-label="Đặt lại mật khẩu">
      <Field label="Mật khẩu mới" htmlFor="matKhauMoi" error={e.matKhauMoi?.message}>
        <PasswordInput id="matKhauMoi" autoComplete="new-password" aria-invalid={!!e.matKhauMoi} {...register("matKhauMoi")} />
        <PasswordStrength password={watch("matKhauMoi")} />
      </Field>
      <Field label="Xác nhận mật khẩu mới" htmlFor="xacNhanMatKhau" error={e.xacNhanMatKhau?.message}>
        <PasswordInput id="xacNhanMatKhau" autoComplete="new-password" aria-invalid={!!e.xacNhanMatKhau} {...register("xacNhanMatKhau")} />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? "Đang lưu…" : "Đặt lại mật khẩu"}
      </Button>
    </form>
  );
}
