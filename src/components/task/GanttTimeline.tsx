"use client";

import type { taskType } from "@/index";
import { cn } from "@/lib/utils";
import { useSheetStore } from "@/lib/utils/SheetContext";
import { updateTaskDates } from "@/lib/utils/TasknMeet";
import { useQueryClient } from "@tanstack/react-query";
import {
  addDays,
  differenceInCalendarDays,
  format,
  isWeekend,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import {
  AlertCircle,
  CalendarPlus,
  CalendarRange,
  Crosshair,
  Plus,
  RefreshCw,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { GanttBar } from "./GanttBar";
import {
  computeTimelineWindow,
  DAY_PX_BY_ZOOM,
  formatLocalISODate,
  type GanttZoom,
  getStatusStyle,
  normalizeTaskRange,
  type NormalizedTaskRange,
  ZOOM_OPTIONS,
} from "./gantt-utils";

type GanttTimelineProps = {
  tasks: taskType[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
};

type ScheduledEntry = {
  task: taskType;
  range: NormalizedTaskRange;
};

const ROW_HEIGHT = 48;
const LABEL_COL_WIDTH_CLASS = "w-[170px] sm:w-[220px] shrink-0";

export const GanttTimeline = ({
  tasks,
  isLoading = false,
  isError = false,
  onRetry,
}: GanttTimelineProps) => {
  const { openSheet } = useSheetStore();
  const queryClient = useQueryClient();

  const [zoom, setZoom] = useState<GanttZoom>("week");
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);
  const hasAutoScrolledRef = useRef(false);

  const today = useMemo(() => startOfDay(new Date()), []);
  const pxPerDay = DAY_PX_BY_ZOOM[zoom];

  const { scheduled, unscheduled } = useMemo(() => {
    const active = tasks.filter((t) => !t.is_deleted);
    const s: ScheduledEntry[] = [];
    const u: taskType[] = [];

    for (const task of active) {
      const range = normalizeTaskRange(task);
      if (range) {
        s.push({ task, range });
      } else {
        u.push(task);
      }
    }

    s.sort((a, b) => a.range.start.getTime() - b.range.start.getTime());
    return { scheduled: s, unscheduled: u };
  }, [tasks]);

  const { windowStart, windowEnd, totalDays } = useMemo(
    () =>
      computeTimelineWindow(
        scheduled.map((entry) => entry.range),
        zoom,
        today
      ),
    [scheduled, zoom, today]
  );

  const totalWidth = totalDays * pxPerDay;
  const todayOffsetPx = differenceInCalendarDays(today, windowStart) * pxPerDay;

  const days = useMemo(() => {
    return Array.from({ length: totalDays }, (_, idx) => addDays(windowStart, idx));
  }, [totalDays, windowStart]);

  const headerGroups = useMemo(() => {
    const groups: Array<{ label: string; startIdx: number; span: number; key: string }> = [];

    if (zoom === "month") {
      // Group top header by year, bottom ticks by month.
      for (let i = 0; i < days.length; i++) {
        const d = days[i];
        const key = String(d.getFullYear());
        const last = groups[groups.length - 1];
        if (last && last.key === key) {
          last.span += 1;
        } else {
          groups.push({ label: key, startIdx: i, span: 1, key });
        }
      }
      return groups;
    }

    for (let i = 0; i < days.length; i++) {
      const d = days[i];
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const last = groups[groups.length - 1];
      if (last && last.key === key) {
        last.span += 1;
      } else {
        groups.push({ label: format(d, "MMMM yyyy"), startIdx: i, span: 1, key });
      }
    }
    return groups;
  }, [days, zoom]);

  const subTicks = useMemo(() => {
    if (zoom === "day") {
      return days.map((d, idx) => ({
        key: d.toISOString(),
        leftPx: idx * pxPerDay,
        widthPx: pxPerDay,
        label: format(d, "d"),
        subLabel: format(d, "EEEEE"),
        isWeekend: isWeekend(d),
        isToday: differenceInCalendarDays(d, today) === 0,
      }));
    }

    if (zoom === "week") {
      const ticks: Array<{
        key: string;
        leftPx: number;
        widthPx: number;
        label: string;
        subLabel?: string;
        isWeekend: boolean;
        isToday: boolean;
      }> = [];
      for (let i = 0; i < days.length; i++) {
        const d = days[i];
        const isFirst = i === 0;
        if (isFirst || d.getTime() === startOfWeek(d, { weekStartsOn: 1 }).getTime()) {
          const endIdx = Math.min(
            days.length,
            i + (7 - ((d.getDay() + 6) % 7))
          );
          ticks.push({
            key: `w-${i}`,
            leftPx: i * pxPerDay,
            widthPx: (endIdx - i) * pxPerDay,
            label: `Wk ${format(d, "w")} · ${format(d, "MMM d")}`,
            isWeekend: false,
            isToday: false,
          });
        }
      }
      return ticks;
    }

    // Month zoom
    const ticks: Array<{
      key: string;
      leftPx: number;
      widthPx: number;
      label: string;
      subLabel?: string;
      isWeekend: boolean;
      isToday: boolean;
    }> = [];
    for (let i = 0; i < days.length; i++) {
      const d = days[i];
      if (i === 0 || d.getTime() === startOfMonth(d).getTime()) {
        let j = i + 1;
        while (j < days.length && days[j].getMonth() === d.getMonth()) j++;
        ticks.push({
          key: `m-${d.getFullYear()}-${d.getMonth()}`,
          leftPx: i * pxPerDay,
          widthPx: (j - i) * pxPerDay,
          label: format(d, "MMM"),
          isWeekend: false,
          isToday: false,
        });
        i = j - 1;
      }
    }
    return ticks;
  }, [days, zoom, pxPerDay, today]);

  const syncScrollMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const nextMax = Math.max(0, el.scrollWidth - el.clientWidth);
    setMaxScroll(nextMax);
    setScrollLeft(Math.min(el.scrollLeft, nextMax));
  }, []);

  useEffect(() => {
    syncScrollMetrics();
    const el = scrollRef.current;
    if (!el) return;

    const ro = new ResizeObserver(syncScrollMetrics);
    ro.observe(el);
    return () => ro.disconnect();
  }, [syncScrollMetrics, totalWidth, scheduled.length]);

  const jumpToToday = useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      const el = scrollRef.current;
      if (!el) return;
      const target = Math.max(0, todayOffsetPx - el.clientWidth * 0.3);
      el.scrollTo({ left: target, behavior });
    },
    [todayOffsetPx]
  );

  // Center on Today on initial load and when zoom changes.
  useEffect(() => {
    if (isLoading) return;
    const id = requestAnimationFrame(() => {
      jumpToToday(hasAutoScrolledRef.current ? "smooth" : "auto");
      hasAutoScrolledRef.current = true;
      syncScrollMetrics();
    });
    return () => cancelAnimationFrame(id);
  }, [zoom, isLoading, jumpToToday, syncScrollMetrics]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    setScrollLeft(next);
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = next;
    }
  };

  const handleGridScroll = () => {
    if (!scrollRef.current) return;
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  const commitDates = useCallback(
    async (task: taskType, nextStart: Date, nextEnd: Date) => {
      const startIso = formatLocalISODate(nextStart <= nextEnd ? nextStart : nextEnd);
      const endIso = formatLocalISODate(nextEnd >= nextStart ? nextEnd : nextStart);

      const previousTasks = queryClient.getQueryData<taskType[]>(["tasks"]);
      setSavingIds((prev) => ({ ...prev, [task.id]: true }));

      // Optimistic cache update for responsive drag/drop.
      queryClient.setQueryData<taskType[]>(["tasks"], (old) =>
        (old ?? []).map((t) =>
          t.id === task.id ? { ...t, start_date: startIso, end_date: endIso } : t
        )
      );

      const result = await updateTaskDates({
        id: task.id,
        start_date: startIso,
        end_date: endIso,
      });

      setSavingIds((prev) => {
        const copy = { ...prev };
        delete copy[task.id];
        return copy;
      });

      if (!result.ok) {
        if (previousTasks) {
          queryClient.setQueryData(["tasks"], previousTasks);
        }
        toast.error(`Failed to update dates: ${result.error ?? "Unknown error"}`);
        return;
      }

      toast.success(`Updated "${task.task_title}" to ${startIso} → ${endIso}`);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    [queryClient]
  );

  const handleQuickSchedule = (task: taskType) => {
    const start = today;
    const end = addDays(today, 2);
    commitDates(task, start, end);
  };

  if (isLoading) {
    return (
      <div className="pt-3 space-y-3" aria-busy="true" aria-label="Loading timeline">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-8 w-56" />
        </div>
        <div className="rounded-[10px] border border-white/10 bg-Secondary p-4 space-y-3">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-5/6" />
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-10 w-4/5" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="pt-3">
        <div
          role="alert"
          className="rounded-[10px] border border-alert-accent/40 bg-alert-accent/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="size-5 text-alert-accent shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-white">Unable to load task timeline</h4>
              <p className="text-sm text-text-secondary">
                Check your connection or Supabase configuration and try again.
              </p>
            </div>
          </div>
          {onRetry && (
            <Button
              type="button"
              onClick={onRetry}
              className="bg-Secondary hover:bg-primary-light border border-white/15 cursor-pointer shrink-0"
            >
              <RefreshCw className="size-4" />
              Retry
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (scheduled.length === 0 && unscheduled.length === 0) {
    return (
      <div className="pt-3">
        <div className="rounded-[10px] border border-dashed border-white/15 bg-Secondary/60 px-6 py-14 text-center space-y-3">
          <CalendarRange className="size-10 mx-auto text-text-secondary" />
          <h3 className="font-semibold">No tasks on your timeline yet</h3>
          <p className="text-sm text-text-secondary max-w-md mx-auto">
            Create a task with a start and due date to plan schedules, drag bars to shift
            dates, and resize durations.
          </p>
          <Button
            type="button"
            onClick={() => openSheet("task")}
            className="bg-Selected text-black hover:bg-Selected/90 font-semibold cursor-pointer"
          >
            <Plus className="size-4" stroke="#000" />
            Create Task
          </Button>
        </div>
      </div>
    );
  }

  const sliderPercent = maxScroll > 0 ? Math.round((scrollLeft / maxScroll) * 100) : 0;

  return (
    <div className="pt-3 space-y-4 min-w-0">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <h3 className="font-semibold">Timeline</h3>
          <span className="hidden sm:inline-flex text-xs text-text-secondary rounded-full bg-Secondary border border-white/10 px-2.5 py-0.5">
            {format(windowStart, "MMM yyyy")} – {format(windowEnd, "MMM yyyy")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status legend */}
          <div className="hidden md:flex items-center gap-3 mr-2 text-xs text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-alert-accent" /> Not Started
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-hold-accent" /> In Progress
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-Selected" /> Completed
            </span>
          </div>

          {/* Zoom selector */}
          <div
            role="group"
            aria-label="Timeline zoom scale"
            className="inline-flex rounded-[8px] border border-white/10 bg-Secondary p-0.5"
          >
            {ZOOM_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={zoom === opt.value}
                onClick={() => setZoom(opt.value)}
                className={cn(
                  "px-2.5 py-1 text-xs font-medium rounded-[6px] transition-colors cursor-pointer",
                  zoom === opt.value
                    ? "bg-Selected !text-black font-semibold"
                    : "text-text-secondary hover:text-text-primary hover:bg-primary-light"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Today jump */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => jumpToToday("smooth")}
            className="h-8 border-white/15 bg-Secondary hover:bg-primary-light text-xs cursor-pointer"
          >
            <Crosshair className="size-3.5" />
            Today
          </Button>
        </div>
      </div>

      {/* Synchronized Timeline Range Slider */}
      <div className="flex items-center gap-3 rounded-[8px] border border-white/10 bg-Secondary px-3 py-2">
        <label
          htmlFor="gantt-range-slider"
          className="text-xs text-text-secondary shrink-0 whitespace-nowrap"
        >
          Pan timeline
        </label>
        <input
          id="gantt-range-slider"
          type="range"
          min={0}
          max={Math.max(1, maxScroll)}
          value={Math.min(scrollLeft, Math.max(1, maxScroll))}
          disabled={maxScroll <= 0}
          onChange={handleSliderChange}
          aria-label="Horizontal timeline slider"
          aria-valuetext={`${sliderPercent}% through schedule window`}
          className="w-full h-1.5 accent-Selected bg-primary-light rounded-full cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        />
        <span className="text-[11px] text-text-secondary tabular-nums w-9 text-right shrink-0">
          {sliderPercent}%
        </span>
      </div>

      {/* Main Gantt Grid */}
      {scheduled.length > 0 ? (
        <div className="rounded-[10px] border border-white/10 bg-Secondary overflow-hidden min-w-0">
          <div className="flex min-w-0">
            {/* Sticky Left Task Column */}
            <div
              className={cn(
                LABEL_COL_WIDTH_CLASS,
                "border-r border-white/10 bg-Secondary z-20 flex flex-col"
              )}
            >
              <div className="h-[52px] border-b border-white/10 px-3 flex items-center justify-between bg-primary-light/60">
                <span className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                  Task ({scheduled.length})
                </span>
              </div>
              <div className="divide-y divide-white/5">
                {scheduled.map(({ task, range }) => {
                  const style = getStatusStyle(task);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => openSheet("task", task)}
                      style={{ height: `${ROW_HEIGHT}px` }}
                      className="w-full px-3 flex items-center justify-between gap-2 text-left hover:bg-primary-light/70 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className={cn("size-2 rounded-full shrink-0", style.dotClass)}
                          aria-hidden="true"
                        />
                        <span className="truncate text-sm font-medium text-text-primary">
                          {task.task_title}
                        </span>
                      </span>
                      <span className="text-[11px] text-text-secondary tabular-nums shrink-0">
                        {range.durationDays}d
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Schedule Area */}
            <div
              ref={scrollRef}
              onScroll={handleGridScroll}
              className="flex-1 min-w-0 overflow-x-auto overflow-y-hidden"
            >
              <div style={{ width: `${totalWidth}px` }} className="relative">
                {/* Date Header */}
                <div className="h-[52px] border-b border-white/10 bg-primary-light/60 relative select-none">
                  {/* Upper group row (months or years) */}
                  <div className="h-[24px] relative border-b border-white/5">
                    {headerGroups.map((g) => (
                      <div
                        key={g.key}
                        style={{
                          left: `${g.startIdx * pxPerDay}px`,
                          width: `${g.span * pxPerDay}px`,
                        }}
                        className="absolute inset-y-0 border-r border-white/10 px-2 flex items-center overflow-hidden"
                      >
                        <span className="text-[11px] font-semibold text-text-secondary truncate">
                          {g.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Lower tick row */}
                  <div className="h-[28px] relative">
                    {subTicks.map((t) => (
                      <div
                        key={t.key}
                        style={{ left: `${t.leftPx}px`, width: `${t.widthPx}px` }}
                        className={cn(
                          "absolute inset-y-0 border-r border-white/5 flex flex-col items-center justify-center overflow-hidden",
                          t.isWeekend && "bg-black/20",
                          t.isToday && "bg-Selected/15"
                        )}
                      >
                        <span
                          className={cn(
                            "text-[11px] leading-none truncate px-1",
                            t.isToday
                              ? "text-Selected font-bold"
                              : "text-text-secondary font-medium"
                          )}
                        >
                          {t.label}
                        </span>
                        {t.subLabel && (
                          <span className="text-[9px] leading-none text-text-secondary/80 mt-0.5">
                            {t.subLabel}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Task Rows + Vertical Grid Lines */}
                <div className="relative divide-y divide-white/5">
                  {/* Vertical weekend/tick guides */}
                  {zoom === "day" &&
                    days.map((d, idx) => (
                      <div
                        key={`bg-${idx}`}
                        style={{ left: `${idx * pxPerDay}px`, width: `${pxPerDay}px` }}
                        className={cn(
                          "pointer-events-none absolute inset-y-0 border-r border-white/5",
                          isWeekend(d) && "bg-black/15"
                        )}
                      />
                    ))}

                  {zoom !== "day" &&
                    subTicks.map((t) => (
                      <div
                        key={`guide-${t.key}`}
                        style={{ left: `${t.leftPx}px` }}
                        className="pointer-events-none absolute inset-y-0 w-px bg-white/5"
                      />
                    ))}

                  {/* Vertical Today Marker */}
                  {todayOffsetPx >= 0 && todayOffsetPx <= totalWidth && (
                    <div
                      aria-hidden="true"
                      style={{ left: `${todayOffsetPx + pxPerDay / 2}px` }}
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-Selected z-20"
                    >
                      <span className="absolute top-0 -translate-x-1/2 rounded-b-[4px] bg-Selected px-1.5 py-0.5 text-[9px] font-bold leading-none text-black shadow">
                        Today
                      </span>
                    </div>
                  )}

                  {scheduled.map(({ task, range }) => (
                    <div
                      key={task.id}
                      style={{ height: `${ROW_HEIGHT}px` }}
                      className="relative"
                    >
                      <GanttBar
                        task={task}
                        range={range}
                        windowStart={windowStart}
                        pxPerDay={pxPerDay}
                        isSaving={Boolean(savingIds[task.id])}
                        onOpen={(t) => openSheet("task", t)}
                        onCommitDates={commitDates}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 bg-primary-light/40 px-3 py-1.5 text-[11px] text-text-secondary flex flex-wrap items-center justify-between gap-2">
            <span>
              Drag a bar to reschedule · drag edges to resize · click a bar to edit
            </span>
            <span className="tabular-nums">
              {scheduled.length} scheduled
              {unscheduled.length > 0 ? ` · ${unscheduled.length} unscheduled` : ""}
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-[10px] border border-dashed border-white/15 bg-Secondary/60 px-6 py-10 text-center space-y-2">
          <CalendarPlus className="size-8 mx-auto text-text-secondary" />
          <h4 className="font-semibold">No scheduled tasks yet</h4>
          <p className="text-sm text-text-secondary">
            Assign dates to the unscheduled tasks below to display them on the timeline.
          </p>
        </div>
      )}

      {/* Unscheduled Fallback Section */}
      {unscheduled.length > 0 && (
        <div className="rounded-[10px] border border-white/10 bg-Secondary p-3 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <CalendarPlus className="size-4 text-text-secondary" />
              Unscheduled Tasks ({unscheduled.length})
            </h4>
            <span className="text-xs text-text-secondary">
              Missing start or due date
            </span>
          </div>
          <div className="divide-y divide-white/5">
            {unscheduled.map((task) => {
              const style = getStatusStyle(task);
              const busy = Boolean(savingIds[task.id]);
              return (
                <div
                  key={task.id}
                  className="py-2 flex flex-wrap items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => openSheet("task", task)}
                    className="flex items-center gap-2 min-w-0 text-left hover:underline cursor-pointer"
                  >
                    <span
                      className={cn("size-2 rounded-full shrink-0", style.dotClass)}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium truncate">
                      {task.task_title}
                    </span>
                  </button>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={busy}
                      onClick={() => handleQuickSchedule(task)}
                      className="h-7 text-xs bg-primary-light hover:bg-Selected hover:!text-black cursor-pointer"
                    >
                      {busy ? "Scheduling..." : "Schedule (3d from today)"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openSheet("task", task)}
                      className="h-7 text-xs border-white/15 bg-transparent hover:bg-primary-light cursor-pointer"
                    >
                      Edit
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
