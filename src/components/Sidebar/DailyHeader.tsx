"use client";

import type { taskType } from "@/index";
import { useData } from "@/lib/(fetchings)/fetchClient";
import { format, startOfDay } from "date-fns";
import React, { useMemo } from "react";

function toLocalDayKey(value: string | Date | null | undefined): string | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : format(value, "yyyy-MM-dd");
  }
  const s = String(value);
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (dateOnly && !s.includes("T")) {
    return `${dateOnly[1]}-${dateOnly[2]}-${dateOnly[3]}`;
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : format(d, "yyyy-MM-dd");
}

const DailyHeader = () => {
  const { data: tasks = [] } = useData({ table: "tasks", date: "end_date" });
  const today = useMemo(() => startOfDay(new Date()), []);
  const todayKey = useMemo(() => format(today, "yyyy-MM-dd"), [today]);

  const { dueTodayCount, activeCount } = useMemo(() => {
    const active = (tasks as taskType[]).filter(
      (t) => !t.is_deleted && !t.is_completed
    );
    const dueToday = active.filter((t) => toLocalDayKey(t.end_date) === todayKey);
    return { dueTodayCount: dueToday.length, activeCount: active.length };
  }, [tasks, todayKey]);

  return (
    <header className="px-1 space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-text-secondary leading-none">
            {format(today, "EEEE")}
          </p>
          <h3 className="text-xl font-semibold tracking-tight text-text-primary tabular-nums mt-1 leading-tight">
            {format(today, "dd MMM yyyy")}
          </h3>
        </div>
      </div>

      <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-Secondary px-2.5 py-1 text-[11px] text-text-secondary tabular-nums leading-none">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-Selected" aria-hidden="true" />
          <span className="text-text-primary/90 font-medium">{dueTodayCount}</span> due today
        </span>
        <span className="text-white/20" aria-hidden="true">
          ·
        </span>
        <span>
          <span className="text-text-primary/90 font-medium">{activeCount}</span> active
        </span>
      </div>
    </header>
  );
};

export default DailyHeader;
