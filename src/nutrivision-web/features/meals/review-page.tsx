"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PageSkeleton } from "@/components/layout/app-shell";
import { ErrorState } from "@/components/shared/error-state";
import { useMeal } from "@/hooks/use-api";
import { isMealType } from "@/lib/meal";
import { MealEditor } from "./editor/meal-editor";
import { scanNoticeKey } from "./scan-page";
import { NoteChip, NotebookHead } from "./notebook-ui";

const crumb = (
  <>
    <Link href="/meals/new" className="underline-offset-2 hover:underline">
      Ghi bữa ăn
    </Link>{" "}
    › Bước 2/2
  </>
);

function ManualMode() {
  const q = useSearchParams().get("loai");
  return (
    <>
      <NotebookHead title="Nhập tay" highlight="món ăn" note="Nhập tên món, thành phần và khẩu phần – hệ thống sẽ tính dinh dưỡng giúp bạn." />
      <MealEditor mode="manual" initialLoai={isMealType(q) ? q : "Trua"} />
    </>
  );
}

function DraftMode({ id }: { id: string }) {
  const router = useRouter();
  const { data, error, isLoading, refetch } = useMeal(id);
  const [notice, setNotice] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    try {
      setNotice(sessionStorage.getItem(scanNoticeKey(id)));
    } catch {
      setNotice(null);
    }
  }, [id]);

  useEffect(() => {
    if (data?.daXacNhan) router.replace(`/meals/${id}`);
  }, [data, id, router]);

  if (isLoading || notice === undefined) return <PageSkeleton />;
  if (error || !data) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (data.daXacNhan) return <PageSkeleton />;
  return (
    <>
      <NotebookHead
        crumb={crumb}
        title="Kiểm tra và"
        highlight="hiệu chỉnh"
        note="Bước 2/2 · Xem lại kết quả nhận diện, chỉnh sửa trước khi lưu chính thức."
        actions={<NoteChip tone="info">Bản nháp · chưa tính vào hôm nay</NoteChip>}
      />
      <MealEditor mode="draft" meal={data} failedNotice={data.aiThatBai ? (data.thongBaoAI ?? notice ?? "AI không nhận diện được món ăn.") : notice} />
    </>
  );
}

export function ReviewPage({ id }: { id: string }) {
  return id === "new" ? <ManualMode /> : <DraftMode id={id} />;
}
