"use client";

import Link from "next/link";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { useDashboard } from "@/hooks/use-api";
import { CalorieBarChart } from "./week-chart";
import { EnergyCard, HeroGreeting } from "./hero-card";
import { TodayMeals } from "./today-meals";
import { Suggestions } from "./suggestions";
import { MonthHeatmap } from "./month-heatmap";
import { StreakCard } from "./streak-card";
import { WeeklyInsights } from "./weekly-insights";
import { QuickLog } from "@/features/meals/quick/quick-log";
import { WaterCard } from "@/features/tracking/water-card";
import { ShareDayDialog } from "./share-day-dialog";

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Đang tải tổng quan">
      <Skeleton className="h-56 rounded-2xl" />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}

export function DashboardPage() {
  const { data, isLoading, error, refetch } = useDashboard();
  if (isLoading) return <DashboardSkeleton />;
  if (error || !data) return <ErrorState error={error} onRetry={() => void refetch()} />;

  return (
    <div className="space-y-7">
      <HeroGreeting data={data} actions={data.coDuLieu ? <ShareDayDialog data={data} /> : undefined} />

      {!data.hoSoDayDu && (
        <div className="sticky-note sticky-blue flex flex-col gap-3 sm:flex-row sm:items-center" role="note" style={{ transform: "rotate(-0.4deg)" }}>
          <span className="pin" aria-hidden />
          <div className="flex-1">
            <h4>Hoàn thiện hồ sơ để có mục tiêu calo chính xác</h4>
            <p className="text-ink-2">Bạn đang dùng mục tiêu mặc định. Nhập chiều cao, cân nặng, mức độ vận động để tính TDEE cá nhân.</p>
          </div>
          <Button asChild variant="outline">
            <Link href="/profile">Cập nhật hồ sơ</Link>
          </Button>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        {data.coDuLieu ? (
          <EnergyCard data={data} />
        ) : (
          <EmptyState
            illustration="welcome"
            title="Chào mừng đến với NutriVision AI!"
            description="Bạn chưa ghi nhận bữa ăn nào. Chụp ảnh món ăn đầu tiên để AI giúp bạn tính calo và dinh dưỡng."
            action={
              <Button asChild size="lg">
                <Link href="/meals/new">
                  <Camera /> Thêm bữa ăn đầu tiên
                </Link>
              </Button>
            }
          />
        )}
        <WaterCard compact />
      </div>

      {data.coDuLieu && (
        <>
          <TodayMeals data={data} />
          <WeeklyInsights />
          <QuickLog />
        </>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="paper-card p-5 sm:p-6" aria-label="Calo 7 ngày gần nhất">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3">
              <h2 className="h-card">
                <span aria-hidden>📈</span> 7 ngày qua
              </h2>
              <span className="text-xs text-pencil">vạch đỏ = mục tiêu · cột nét đứt = hôm nay</span>
            </div>
            <CalorieBarChart data={data.bayNgay} height={240} />
          </section>
          <StreakCard />
        </div>
        <div className="space-y-6">
          <MonthHeatmap today={data.ngay} />
          <Suggestions />
        </div>
      </div>
    </div>
  );
}
