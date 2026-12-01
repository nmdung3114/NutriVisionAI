"use client";

import { PageHeader } from "@/components/shared/page-header";
import { WeightCard } from "./weight-card";

export function TrackingPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Cân nặng" />
      <WeightCard />
    </div>
  );
}
