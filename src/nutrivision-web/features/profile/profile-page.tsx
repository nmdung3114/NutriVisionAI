"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/layout/user-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { useProfile } from "@/hooks/use-api";
import { useAuth } from "@/providers/auth-provider";
import { AvatarCard } from "./avatar-card";
import { ChangePasswordForm } from "./change-password-form";
import { ProfileForm } from "./profile-form";

/** Tab kiểu nhãn dán mép vở: tab đang chọn nền giấy trắng, gờ trên đỏ PTIT. */
const TAB =
  "-mb-[2px] h-auto flex-none border-[1.5px] border-b-0 border-rule bg-paper-2 px-2.5 py-2 text-sm text-ink-2 sm:px-4 sm:text-[15px] " +
  "group-data-[variant=default]/tabs-list:rounded-t-xl group-data-[variant=default]/tabs-list:rounded-b-none " +
  "group-data-[variant=default]/tabs-list:data-[state=active]:shadow-none data-[state=active]:border-t-[3px] data-[state=active]:border-t-ptit data-[state=active]:bg-sheet data-[state=active]:text-ink";

export function ProfilePage() {
  const { user } = useAuth();
  const isAdmin = user?.vaiTro === "ADMIN";
  const { data, error, isLoading, refetch } = useProfile();

  if (isAdmin) {
    return (
      <div>
        <div className="mb-6 mt-1">
          <p className="text-xs font-medium text-pencil">
            Quản trị · <span className="text-ink-2">Hồ sơ cá nhân</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Hồ sơ quản trị viên</h1>
        </div>
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        ) : error || !data ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
            {data.daDayDu ? (
              <AvatarCard profile={data} />
            ) : (
              <section className="rounded-xl border border-rule bg-sheet p-5 text-center shadow-xs" aria-label="Thông tin tài khoản">
                <div className="mx-auto w-fit">
                  <UserAvatar name={data.hoTen} url={data.anhDaiDienUrl} className="size-20 text-xl" />
                </div>
                <h2 className="mt-3 text-lg font-semibold text-ink">{data.hoTen}</h2>
                <p className="mt-0.5 break-all text-sm text-pencil">{data.email}</p>
                <span className="mt-3 inline-flex rounded-full border border-water/30 bg-water-soft px-2.5 py-0.5 text-xs font-semibold text-info">
                  Quản trị viên
                </span>
              </section>
            )}
            <div className="max-w-[520px]">
              <ChangePasswordForm />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Hồ sơ của mình" description="Thông tin thể trạng giúp hệ thống tính mục tiêu calo phù hợp với bạn." />
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : error || !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <Tabs defaultValue="info" className="gap-5">
          <TabsList aria-label="Mục hồ sơ" className="h-auto w-full flex-wrap justify-start gap-1.5 rounded-none border-0 border-b-2 border-rule bg-transparent p-0">
            <TabsTrigger value="info" className={TAB}>
              Thông tin
            </TabsTrigger>
            <TabsTrigger value="security" className={TAB}>
              Bảo mật
            </TabsTrigger>
          </TabsList>
          <TabsContent value="info">
            <div className="grid items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
              <AvatarCard profile={data} />
              <ProfileForm profile={data} />
            </div>
          </TabsContent>
          <TabsContent value="security">
            <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
              <ChangePasswordForm />
              <div className="space-y-7 pt-2">
                <aside className="sticky-note sticky-pink">
                  <span className="pin" aria-hidden />
                  <h4>Sau khi đổi mật khẩu</h4>
                  Mọi thiết bị khác đang đăng nhập sẽ bị đăng xuất. Máy bạn đang dùng nhận phiên mới nên vẫn tiếp tục dùng bình thường.
                </aside>
                <aside className="sticky-note sticky-green rotate-[1.4deg]">
                  <span className="pin" aria-hidden />
                  <h4>Mật khẩu thế nào là ổn?</h4>
                  8–128 ký tự, có cả chữ và số. Kết hợp chữ hoa với chữ thường, thêm ký tự đặc biệt hoặc dài từ 12 ký tự để lên “Rất mạnh”.
                </aside>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
