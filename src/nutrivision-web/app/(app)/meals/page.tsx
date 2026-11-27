import type { Metadata } from "next";
import { Suspense } from "react";
import { HistoryPage } from "@/features/meals/history-page";

export const metadata: Metadata = { title: "Nhật ký ăn uống" };

export default function Page() {
  return (
    <Suspense>
      <HistoryPage />
    </Suspense>
  );
}
