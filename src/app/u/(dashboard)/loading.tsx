import { LoadingRegion } from "@/components/ui/async-state";
import { Skeleton } from "@/components/ui/skeleton";
import React from "react";

export default function DashboardLoading() {
  return (
    <LoadingRegion label="Loading page..." className="w-full min-w-0 px-3 sm:px-5 pb-6 pt-2 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton width={160} height={32} rounded="bar" />
        <Skeleton width={120} height={36} rounded="bar" />
      </div>

      <div className="flex items-center gap-2 overflow-hidden">
        <Skeleton width={92} height={34} rounded="bar" />
        <Skeleton width={76} height={34} rounded="bar" />
        <Skeleton width={82} height={34} rounded="bar" />
        <Skeleton width={96} height={34} rounded="bar" />
      </div>

      <div className="rounded-[12px] border border-white/10 bg-Secondary p-4 space-y-3">
        <Skeleton height={44} width="100%" rounded="card" />
        <Skeleton height={44} width="100%" rounded="card" />
        <Skeleton height={44} width="100%" rounded="card" />
        <Skeleton height={44} width="92%" rounded="card" />
        <Skeleton height={44} width="84%" rounded="card" />
      </div>
    </LoadingRegion>
  );
}
