import type { Metadata } from "next";
import { Suspense } from "react";
import { LogsPage } from "@/features/admin/logs-page";

export const metadata: Metadata = { title: "Quản trị – Nhật ký" };

export default function Page() {
  return (
    <Suspense>
      <LogsPage />
    </Suspense>
  );
}
