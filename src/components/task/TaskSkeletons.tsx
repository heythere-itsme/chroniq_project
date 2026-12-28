import React from "react";
import { LoadingRegion } from "../ui/async-state";
import { Skeleton } from "../ui/skeleton";
import {
  GANTT_HEADER_HEIGHT,
  GANTT_LABEL_COL_WIDTH,
  GANTT_ROW_HEIGHT,
  TASK_STATUS_COLUMNS,
} from "./gantt-utils";

const STAGGER_BARS = [
  { left: "8%", width: "26%" },
  { left: "22%", width: "38%" },
  { left: "14%", width: "22%" },
  { left: "34%", width: "32%" },
  { left: "18%", width: "28%" },
  { left: "42%", width: "24%" },
];

export function TaskOverviewSkeleton({ count = 4 }: { count?: number }) {
  return (
    <LoadingRegion label="Loading overview tasks..." className="space-y-2.5">
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          className="rounded-[8px] px-4 py-3 w-full bg-Secondary border border-white/5 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <Skeleton width={20} height={20} rounded="sm" />
              <Skeleton height={16} width={idx % 2 === 0 ? "52%" : "38%"} />
            </div>
            <div className="flex items-center gap-1.5">
              <Skeleton width={82} height={22} rounded="pill" />
              <Skeleton width={54} height={22} rounded="pill" />
            </div>
            <Skeleton width={150} height={14} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <Skeleton height={13} width="45%" />
            <div className="flex items-center gap-3">
              <Skeleton width={90} height={13} />
              <Skeleton width={16} height={16} rounded="sm" />
            </div>
          </div>
        </div>
      ))}
    </LoadingRegion>
  );
}

export function TaskListSkeleton({ count = 7 }: { count?: number }) {
  return (
    <LoadingRegion label="Loading task list..." className="space-y-2.5">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="flex items-center gap-2 w-full">
          <div className="flex items-center justify-between gap-3 w-full bg-Secondary border border-white/5 px-3 py-2.5 rounded-[8px]">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <Skeleton width={20} height={20} rounded="sm" />
              <Skeleton height={14} width={idx % 3 === 0 ? "62%" : idx % 2 === 0 ? "46%" : "55%"} />
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <Skeleton width={52} height={22} rounded="pill" />
              <Skeleton width={84} height={22} rounded="pill" />
            </div>
            <Skeleton width={128} height={13} className="hidden md:block" />
            <Skeleton width={32} height={13} />
            <Skeleton width={26} height={26} rounded="circle" className="hidden sm:block" />
          </div>
          <Skeleton width={32} height={32} rounded="bar" />
        </div>
      ))}
    </LoadingRegion>
  );
}

export function TaskCompletedSkeleton({ count = 5 }: { count?: number }) {
  return (
    <LoadingRegion label="Loading completed tasks..." className="space-y-2.5 opacity-85">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="flex items-center gap-2 w-full">
          <div className="flex items-center justify-between gap-3 w-full bg-Secondary border border-white/5 px-3 py-2.5 rounded-[8px]">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <Skeleton width={20} height={20} rounded="sm" />
              <Skeleton height={14} width={idx % 2 === 0 ? "50%" : "40%"} />
            </div>
            <Skeleton width={54} height={22} rounded="pill" className="hidden sm:block" />
            <Skeleton width={128} height={13} className="hidden md:block" />
            <Skeleton width={84} height={13} />
          </div>
          <Skeleton width={32} height={32} rounded="bar" />
        </div>
      ))}
    </LoadingRegion>
  );
}

export function TaskBoardColumnsSkeleton() {
  return (
    <LoadingRegion
      label="Loading board columns..."
      className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0 items-start"
    >
      {TASK_STATUS_COLUMNS.map((col, colIdx) => (
        <div
          key={col.key}
          className="rounded-[12px] border border-white/10 bg-Secondary/75 p-3 flex flex-col gap-3 min-h-[300px]"
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <span className={`size-2.5 rounded-full shrink-0 ${col.dotClass}`} />
              <span className="text-sm font-semibold">{col.label}</span>
              <Skeleton width={24} height={18} rounded="pill" />
            </div>
            <Skeleton width={24} height={24} rounded="bar" />
          </div>
          <div className="space-y-2.5">
            {Array.from({ length: colIdx === 1 ? 3 : 2 }, (_, idx) => (
              <div
                key={idx}
                className="rounded-[10px] border border-white/10 bg-primary-light p-3 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <Skeleton height={14} width={idx % 2 === 0 ? "72%" : "58%"} />
                  <Skeleton width={34} height={18} rounded="sm" />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <Skeleton width={104} height={12} />
                  <div className="flex items-center gap-2">
                    <Skeleton width={28} height={18} rounded="sm" />
                    <Skeleton width={20} height={20} rounded="circle" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton height={6} width="100%" rounded="pill" />
                  <Skeleton width={24} height={10} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </LoadingRegion>
  );
}

export function GanttTimelineSkeletonFrame({ rows = 6 }: { rows?: number }) {
  return (
    <LoadingRegion
      label="Loading timeline tasks..."
      className="rounded-[12px] border border-white/10 bg-Secondary overflow-hidden min-w-0 flex flex-col"
    >
      <div className="flex border-b border-white/10 bg-primary-light/70" style={{ height: `${GANTT_HEADER_HEIGHT}px` }}>
        <div
          style={{ width: `${GANTT_LABEL_COL_WIDTH}px` }}
          className="hidden sm:flex shrink-0 border-r border-white/10 bg-primary-light px-4 items-center"
        >
          <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider leading-none">
            Task (—)
          </span>
        </div>
        <div className="flex-1 flex flex-col justify-center gap-2 px-4 min-w-0">
          <div className="flex gap-8">
            <Skeleton width={108} height={12} />
            <Skeleton width={96} height={12} />
            <Skeleton width={110} height={12} className="hidden md:block" />
          </div>
          <div className="flex gap-6">
            <Skeleton width={70} height={10} />
            <Skeleton width={70} height={10} />
            <Skeleton width={70} height={10} className="hidden sm:block" />
            <Skeleton width={70} height={10} className="hidden md:block" />
          </div>
        </div>
      </div>

      <div className="flex flex-col divide-y divide-white/5 pb-3">
        {Array.from({ length: rows }, (_, idx) => {
          const bar = STAGGER_BARS[idx % STAGGER_BARS.length];
          return (
            <div key={idx} style={{ height: `${GANTT_ROW_HEIGHT}px` }} className="flex items-stretch">
              <div
                style={{ width: `${GANTT_LABEL_COL_WIDTH}px` }}
                className="hidden sm:flex shrink-0 border-r border-white/10 px-3.5 items-center gap-2.5"
              >
                <Skeleton width={8} height={8} rounded="circle" />
                <Skeleton height={13} className="flex-1" />
                <Skeleton width={20} height={20} rounded="circle" />
                <Skeleton width={24} height={12} />
              </div>
              <div className="relative flex-1 min-w-0 flex items-center">
                <div
                  style={{ left: bar.left, width: bar.width }}
                  className="absolute h-[34px] rounded-[7px] skeleton-shimmer border border-white/10"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-white/10 bg-primary-light/40 px-4 py-2 text-[11px] text-text-secondary flex items-center justify-between gap-2">
        <span>Drag a bar to reschedule · drag edges to resize · click a bar to edit</span>
        <Skeleton width={68} height={12} />
      </div>
    </LoadingRegion>
  );
}

export function TaskBoardGanttSkeleton() {
  return (
    <LoadingRegion
      label="Loading board timeline..."
      className="rounded-[12px] border border-white/10 bg-Secondary overflow-hidden flex flex-col"
    >
      <div className="flex border-b border-white/10 bg-primary-light/70" style={{ height: `${GANTT_HEADER_HEIGHT}px` }}>
        <div
          style={{ width: `${GANTT_LABEL_COL_WIDTH}px` }}
          className="hidden sm:flex shrink-0 border-r border-white/10 bg-primary-light px-4 items-center"
        >
          <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider leading-none">
            Swimlanes (—)
          </span>
        </div>
        <div className="flex-1 flex items-center gap-8 px-4 min-w-0">
          <Skeleton width={86} height={12} />
          <Skeleton width={86} height={12} />
          <Skeleton width={86} height={12} className="hidden md:block" />
        </div>
      </div>

      <div className="pb-3">
        {TASK_STATUS_COLUMNS.map((lane, laneIdx) => {
          const bar = STAGGER_BARS[laneIdx % STAGGER_BARS.length];
          return (
            <div key={lane.key} className="border-b border-white/10 last:border-b-0">
              <div className="flex h-9 bg-primary-dark/50 border-b border-white/5 items-center px-3 gap-2">
                <span className={`size-2 rounded-full shrink-0 ${lane.dotClass}`} />
                <span className="text-xs font-semibold">{lane.label}</span>
              </div>
              <div style={{ height: `${GANTT_ROW_HEIGHT}px` }} className="flex items-stretch">
                <div
                  style={{ width: `${GANTT_LABEL_COL_WIDTH}px` }}
                  className="hidden sm:flex shrink-0 border-r border-white/10 px-3.5 items-center gap-2"
                >
                  <Skeleton height={13} className="flex-1" />
                  <Skeleton width={20} height={20} rounded="circle" />
                  <Skeleton width={24} height={12} />
                </div>
                <div className="relative flex-1 min-w-0 flex items-center">
                  <div
                    style={{ left: bar.left, width: bar.width }}
                    className="absolute h-[34px] rounded-[7px] skeleton-shimmer border border-white/10"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </LoadingRegion>
  );
}
