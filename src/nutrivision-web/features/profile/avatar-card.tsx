"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Camera, Info, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initials } from "@/components/layout/user-avatar";
import { assetUrl } from "@/lib/config";
import { profileApi } from "@/lib/api/profile";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { AVATAR_MAX, formatBytes, validateImageBasics } from "@/lib/image";
import { useAuth } from "@/providers/auth-provider";
import type { Profile } from "@/types/api";

export function AvatarCard({ profile }: { profile: Profile }) {
  const qc = useQueryClient();
  const { patchUser } = useAuth();
  const ref = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const upload = useMutation({
    mutationFn: (f: File) => profileApi.uploadAvatar(f),
    onSuccess: (r) => {
      patchUser({ anhDaiDienUrl: r.anhDaiDienUrl });
      void qc.invalidateQueries({ queryKey: ["profile"] });
      setFile(null);
      toast.success("Đã cập nhật ảnh đại diện");
    },
    onError: (e) => {
      if (e instanceof ApiError && e.code === "PROFILE_REQUIRED") setError("Hãy lưu hồ sơ trước khi đổi ảnh đại diện.");
      else setError(errorMessage(e));
    },
  });

  const pick = (f: File | undefined) => {
    if (!f) return;
    const err = validateImageBasics(f, AVATAR_MAX);
    if (err) {
      setError(err);
      setFile(null);
      return;
    }
    setError(null);
    setFile(f);
  };

  const avatar = assetUrl(profile.anhDaiDienUrl);
  const firstName = profile.hoTen.trim().split(/\s+/).pop() ?? profile.hoTen;

  return (
    <aside
      className="paper-card relative grid items-center gap-5 p-5 pt-7 text-center sm:grid-cols-[150px_minmax(0,1fr)] sm:text-left xl:block xl:text-center"
      aria-label="Ảnh đại diện"
    >
      <span className="tape" aria-hidden />
      <figure className="polaroid mx-auto w-[150px] p-2.5 pb-[34px] xl:w-[170px]">
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt={`Ảnh đại diện của ${profile.hoTen}`} />
        ) : (
          <div role="img" aria-label={`Ảnh đại diện chữ ${initials(profile.hoTen)}`} className="grid aspect-square place-items-center rounded-[2px] bg-leaf-soft font-hand text-[64px] text-leaf-deep dark:bg-[#dfe9d3] dark:text-[#23592f]">
            {initials(profile.hoTen)}
          </div>
        )}
        <figcaption>{firstName}</figcaption>
      </figure>
      {profile.daDayDu && (
        <span className="stamp stamp-sm stamp-green absolute right-4 top-32 max-xl:hidden" role="img" aria-label="Hồ sơ đã đủ thông tin">
          <span aria-hidden>
            hồ sơ<b>ĐỦ</b>✓
          </span>
        </span>
      )}
      <div className="min-w-0">
        <h2 className="mt-1 break-words font-hand text-[26px] leading-tight xl:mt-3.5">{profile.hoTen}</h2>
        <p className="break-all text-sm text-pencil">{profile.email}</p>
        <p className="mt-2 text-xs text-pencil">JPG, PNG hoặc WEBP, tối đa 5MB.</p>
        {!profile.daDayDu && !error && (
          <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-warn sm:justify-start xl:justify-center">
            <Info className="size-3.5 shrink-0" /> Hãy lưu hồ sơ trước khi đổi ảnh đại diện.
          </p>
        )}
        {error && (
          <p role="alert" className="mt-2 text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <div className="mt-3">
          <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.click()}>
            <Camera /> Chọn ảnh
          </Button>
        </div>
        {file && (
          <>
            <div className="mt-3 flex items-center gap-2.5 rounded-xl border-[1.5px] border-dashed border-[var(--grid-strong)] bg-sheet px-3 py-2.5 text-left">
              {preview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Xem trước ảnh vừa chọn" className="size-11 shrink-0 rounded-full object-cover" />
              )}
              <div className="min-w-0 flex-1 text-sm">
                <b className="block truncate">{file.name}</b>
                <span className="text-pencil">{formatBytes(file.size)}</span>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start xl:justify-center">
              <Button type="button" size="sm" disabled={upload.isPending} onClick={() => upload.mutate(file)}>
                <Upload /> {upload.isPending ? "Đang tải lên…" : "Lưu ảnh"}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => { setFile(null); setError(null); }}>
                Bỏ chọn
              </Button>
            </div>
          </>
        )}
        <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Chọn ảnh đại diện" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
    </aside>
  );
}
