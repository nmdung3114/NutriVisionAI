"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/shared/field";
import { authApi } from "@/lib/api/auth";
import { errorMessage } from "@/lib/api/errors";
import { applyFieldErrors } from "@/lib/forms";
import { emailOnlySchema, type EmailOnlyValues } from "./schemas";
import { StateIcon } from "./notice";

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const form = useForm<EmailOnlyValues>({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: "" } });
  const { register, handleSubmit, formState } = form;
  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (e) {
      if (!applyFieldErrors(form, e)) toast.error(errorMessage(e));
    }
  });
  if (sent)
    return (
      <div className="grid justify-items-center gap-2 text-center" role="status">
        <StateIcon tone="ok" />
        <h2 className="font-hand text-[25px] leading-tight">Đã gửi thư cho bạn</h2>
        <p className="max-w-[340px] text-sm text-ink-2">
          Nếu email tồn tại trong hệ thống, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu. Liên kết có hạn sử dụng, hãy kiểm tra cả thư rác.
        </p>
      </div>
    );
  return (
    <form onSubmit={onSubmit} className="grid gap-3.5" noValidate aria-label="Quên mật khẩu">
      <Field label="Email" htmlFor="email" error={formState.errors.email?.message} hint="Email bạn đã dùng khi đăng ký tài khoản.">
        <Input id="email" type="email" autoComplete="email" placeholder="ban@example.com" aria-invalid={!!formState.errors.email} {...register("email")} />
      </Field>
      <Button type="submit" size="lg" variant="ptit" className="w-full" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? "Đang gửi…" : "Gửi hướng dẫn đặt lại"}
      </Button>
    </form>
  );
}
