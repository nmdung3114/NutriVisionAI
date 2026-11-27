"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authApi } from "@/lib/api/auth";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { ResendVerificationForm } from "./resend-verification-form";
import { NoteBlock, StateIcon } from "./notice";

type State =
  | { kind: "loading" }
  | { kind: "success" }
  | { kind: "already" }
  | { kind: "expired" }
  | { kind: "invalid"; message: string };

export function VerifyEmail({ token }: { token: string }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: token ? "loading" : "invalid" } as State);
  const started = useRef(false);

  useEffect(() => {
    if (!token) {
      setState({ kind: "invalid", message: "Liên kết xác thực thiếu mã token." });
      return;
    }
    if (started.current) return; // tránh POST hai lần (StrictMode)
    started.current = true;
    authApi
      .verifyEmail(token)
      .then((r) => setState({ kind: r?.daXacThucTruocDo ? "already" : "success" }))
      .catch((e) => {
        if (e instanceof ApiError && e.code === "TOKEN_EXPIRED") setState({ kind: "expired" });
        else if (e instanceof ApiError && e.code === "TOKEN_USED") setState({ kind: "already" });
        else setState({ kind: "invalid", message: errorMessage(e) });
      });
  }, [token]);

  useEffect(() => {
    if (state.kind !== "success") return;
    const t = setTimeout(() => router.replace("/login"), 3000);
    return () => clearTimeout(t);
  }, [state, router]);

  const today = new Date().toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

  return (
    <div className="grid justify-items-center gap-2 text-center" role="status" aria-live="polite">
      {state.kind === "loading" && (
        <>
          <span className="mx-auto mb-1.5 grid size-16 place-items-center rounded-[47%_53%_50%_50%/52%_48%_52%_48%] border-2 bg-leaf-soft text-leaf-deep" aria-hidden>
            <Loader2 className="size-[30px] motion-safe:animate-spin" />
          </span>
          <p className="font-hand text-lg text-pencil">Đang xác thực email của bạn…</p>
        </>
      )}
      {state.kind === "success" && (
        <>
          <div className="stamp stamp-green" aria-hidden>
            <span>
              đã<b>XÁC THỰC</b>
              {today}
            </span>
          </div>
          <h2 className={H2}>Xác thực email thành công!</h2>
          <p className={P}>Tài khoản đã được kích hoạt. Bạn sẽ được chuyển tới trang đăng nhập sau 3 giây…</p>
          <Button asChild size="lg" className="mt-2">
            <Link href="/login">Đăng nhập ngay</Link>
          </Button>
        </>
      )}
      {state.kind === "already" && (
        <>
          <StateIcon tone="info" />
          <h2 className={H2}>Email đã được xác thực trước đó</h2>
          <p className={P}>Bạn có thể đăng nhập bình thường.</p>
          <Button asChild size="lg" className="mt-2">
            <Link href="/login">Đến trang đăng nhập</Link>
          </Button>
        </>
      )}
      {state.kind === "expired" && (
        <>
          <StateIcon tone="warn" />
          <h2 className={H2}>Liên kết đã hết hạn</h2>
          <p className={P}>Nhập email để nhận liên kết xác thực mới.</p>
          <NoteBlock title="Nhận liên kết mới" className="mt-2 w-full">
            <ResendVerificationForm />
          </NoteBlock>
        </>
      )}
      {state.kind === "invalid" && (
        <>
          <StateIcon tone="err" />
          <h2 className={H2}>Liên kết không hợp lệ</h2>
          <p className={P}>{state.message}</p>
          <NoteBlock title="Gửi lại liên kết xác thực" className="mt-2 w-full">
            <ResendVerificationForm />
          </NoteBlock>
          <Link href="/login" className="mt-2 text-sm font-bold text-leaf-deep underline-offset-4 hover:underline">
            ← Quay lại đăng nhập
          </Link>
        </>
      )}
    </div>
  );
}

const H2 = "font-hand text-[25px] leading-tight";
const P = "max-w-[340px] text-sm text-ink-2";
