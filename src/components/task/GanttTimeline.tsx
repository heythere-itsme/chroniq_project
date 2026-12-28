"use client";

import type { taskType } from "@/index";
import { cn } from "@/lib/utils";
import { useSheetStore } from "@/lib/utils/SheetContext";
import { updateTaskDates } from "@/lib/utils/TasknMeet";
import { useQueryClient } from "@tanstack/react-query";
import { addDays, differenceInCalendarDays, startOfDay } from "date-fns";
import {
  AlertCircle,
  CalendarPlus,
  CalendarRange,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { GanttBar } from "./GanttBar";
import {
  buildDependencyConnectors,
  buildTimelineHeaders,
  computeTimelineWindow,
  DAY_PX_BY_ZOOM,
  formatLocalISODate,
  GANTT_HEADER_HEIGHT,
  GANTT_LABEL_COL_WIDTH,
  GANTT_ROW_HEIGHT,
  type GanttZoom,
  getStatusStyle,
  normalizeTaskRange,
  type NormalizedTaskRange,
  ZOOM_OPTIONS,
} from "./gantt-utils";
import { TaskAssigneeAvatar } from "./TaskAvatar";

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

export const GanttTimeline = ({
  tasks,
  isLoading = false,
  isError = false,
  onRetry,
}: GanttTimelineProps) => {
  const { openSheet } = useSheetStore();
  const queryClient = useQueryClient();

  const [zoom, setZoom] = useState<GanttZoom>("week");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUnscheduled, setShowUnscheduled] = useState(true);
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});
  const [previewRanges, setPreviewRanges] = useState<
    Record<string, { start: Date; end: Date }>
  >({});

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const anchorDateRef = useRef<Date | null>(null);
  const hasAutoScrolledRef = useRef(false);

  const today = useMemo(() => startOfDay(new Date()), []);
  const pxPerDay = DAY_PX_BY_ZOOM[zoom];

  const { scheduled, unscheduled, activeCount } = useMemo(() => {
    const active = tasks.filter((t) => !t.is_deleted);
    const needle = searchQuery.trim().toLowerCase();
    const filtered = needle
      ? active.filter(
          (t) =>
            t.task_title.toLowerCase().includes(needle) ||
            (t.task_description ?? "").toLowerCase().includes(needle)
        )
      : active;

    const s: ScheduledEntry[] = [];
    const u: taskType[] = [];

    for (const task of filtered) {
      const range = normalizeTaskRange(task);
      if (range) s.push({ task, range });
      else u.push(task);
    }

    s.sort((a, b) => a.range.start.getTime() - b.range.start.getTime());
    return { scheduled: s, unscheduled: u, activeCount: active.length };
  }, [tasks, searchQuery]);

  const { windowStart, totalDays } = useMemo(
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

  const days = useMemo(
    () => Array.from({ length: totalDays }, (_, idx) => addDays(windowStart, idx)),
    [totalDays, windowStart]
  );

  const { headerGroups, subTicks } = useMemo(
    () => buildTimelineHeaders(days, zoom, pxPerDay, today),
    [days, zoom, pxPerDay, today]
  );

  const connectors = useMemo(
    () =>
      buildDependencyConnectors(
        scheduled.map((entry, idx) => ({ ...entry, rowIndex: idx })),
        windowStart,
        pxPerDay,
        GANTT_ROW_HEIGHT,
        previewRanges
      ),
    [scheduled, windowStart, pxPerDay, previewRanges]
  );

  const scrollToDate = useCallback(
    (targetDate: Date, behavior: ScrollBehavior = "smooth") => {
      const el = scrollRef.current;
      if (!el) return;
      const visibleTimelineWidth = Math.max(200, el.clientWidth - GANTT_LABEL_COL_WIDTH);
      const offsetPx = differenceInCalendarDays(targetDate, windowStart) * pxPerDay;
      const target = Math.max(0, offsetPx - visibleTimelineWidth * 0.35);
      el.scrollTo({ left: target, behavior });
    },
    [windowStart, pxPerDay]
  );

  // Preserve visible date anchor when switching zoom scales; center on Today initially.
  const handleZoomChange = (nextZoom: GanttZoom) => {
    if (nextZoom === zoom) return;
    const el = scrollRef.current;
    if (el) {
      const visibleTimelineWidth = Math.max(200, el.clientWidth - GANTT_LABEL_COL_WIDTH);
      const centerPx = el.scrollLeft + visibleTimelineWidth * 0.35;
      const daysFromStart = Math.round(centerPx / pxPerDay);
      anchorDateRef.current = addDays(windowStart, daysFromStart);
    }
    setZoom(nextZoom);
  };

  useEffect(() => {
    if (isLoading) return;
    const id = requestAnimationFrame(() => {
      if (!hasAutoScrolledRef.current) {
        scrollToDate(today, "auto");
        hasAutoScrolledRef.current = true;
      } else if (anchorDateRef.current) {
        scrollToDate(anchorDateRef.current, "auto");
        anchorDateRef.current = null;
      }
    });
    return () => cancelAnimationFrame(id);
  }, [zoom, isLoading, scrollToDate, today]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    if (e.shiftKey && Math.abs(e.deltaY) > 0 && Math.abs(e.deltaX) === 0) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    }
  };

  const handlePreviewChange = useCallback(
    (taskId: string, preview: { start: Date; end: Date } | null) => {
      setPreviewRanges((prev) => {
        if (!preview) {
          if (!(taskId in prev)) return prev;
          const next = { ...prev };
          delete next[taskId];
          return next;
        }
        return { ...prev, [taskId]: preview };
      });
    },
    []
  );

  const commitDates = useCallback(
    async (task: taskType, nextStart: Date, nextEnd: Date) => {
      const startIso = formatLocalISODate(nextStart <= nextEnd ? nextStart : nextEnd);
      const endIso = formatLocalISODate(nextEnd >= nextStart ? nextEnd : nextStart);

      const previousTasks = queryClient.getQueryData<taskType[]>(["tasks"]);
      setSavingIds((prev) => ({ ...prev, [task.id]: true }));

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
        if (previousTasks) queryClient.setQueryData(["tasks"], previousTasks);
        toast.error(`Failed to update dates: ${result.error ?? "Unknown error"}`);
        return;
      }

      toast.success(`Updated "${task.task_title}" (${startIso} → ${endIso})`);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    [queryClient]
  );

  const handleQuickSchedule = (task: taskType) => {
    commitDates(task, today, addDays(today, 2));
  };

  if (isLoading) {
    return (
      <div className="pt-3 space-y-3" aria-busy="true" aria-label="Loading timeline">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-9 w-80 max-w-full" />
        </div>
        <div className="rounded-[12px] border border-white/10 bg-Secondary p-4 space-y-3">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-5/6" />
          <Skeleton className="h-11 w-2/3" />
          <Skeleton className="h-11 w-4/5" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="pt-3">
        <div
          role="alert"
          className="rounded-[12px] border border-alert-accent/40 bg-alert-accent/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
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
              <RefreshCw className="size-4 shrink-0" />
              Retry
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (activeCount === 0) {
    return (
      <div className="pt-3">
        <div className="rounded-[12px] border border-dashed border-white/15 bg-Secondary/60 px-6 py-16 text-center space-y-3">
          <CalendarRange className="size-10 mx-auto text-text-secondary" />
          <h3 className="font-semibold">No tasks on your timeline yet</h3>
          <p className="text-sm text-text-secondary max-w-md mx-auto">
            Create a task with a start and due date to plan schedules, drag bars to shift
            dates, and resize durations.
          </p>
          <Button
            type="button"
            onClick={() => openSheet("task")}
            className="bg-Selected text-black hover:bg-Selected/90 font-semibold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus className="size-4 shrink-0" stroke="#000" />
            Add Task
          </Button>
        </div>
      </div>
    );
  }

  const bodyMinHeight = Math.max(scheduled.length * GANTT_ROW_HEIGHT, GANTT_ROW_HEIGHT * 3);

  return (
    <div className="pt-3 space-y-4 min-w-0">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold leading-none">Timeline</h3>

        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {/* Today button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => scrollToDate(today, "smooth")}
            className="h-9 px-3 border-white/10 bg-Secondary hover:bg-primary-light text-xs font-medium cursor-pointer inline-flex items-center gap-1.5"
          >
            <Crosshair className="size-3.5 shrink-0" />
            <span>Today</span>
          </Button>

          {/* Scale segmented control */}
          <div
            role="group"
            aria-label="Timeline zoom scale"
            className="inline-flex h-9 items-center rounded-[8px] border border-white/10 bg-Secondary p-1 gap-0.5"
          >
            {ZOOM_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={zoom === opt.value}
                onClick={() => handleZoomChange(opt.value)}
                className={cn(
                  "h-full px-3 inline-flex items-center justify-center text-xs font-medium rounded-[6px] leading-none transition-colors cursor-pointer whitespace-nowrap",
                  zoom === opt.value
                    ? "bg-Selected text-black font-semibold"
                    : "text-text-secondary hover:text-text-primary hover:bg-primary-light"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Search input (flex wrapper so icon never overlaps text) */}
          <div className="flex items-center gap-2 h-9 px-2.5 rounded-[8px] border border-white/10 bg-Secondary focus-within:border-Selected/60 transition-colors w-full sm:w-[210px] min-w-0">
            <Search className="size-4 text-text-secondary shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search timeline tasks"
              className="flex-1 min-w-0 bg-transparent text-xs text-text-primary placeholder:text-text-secondary focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="shrink-0 rounded-[4px] p-0.5 text-text-secondary hover:text-text-primary cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Add Task */}
          <Button
            type="button"
            onClick={() => openSheet("task")}
            className="h-9 px-3 bg-Selected hover:bg-Selected/90 text-black text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="size-4 shrink-0" stroke="#000" />
            <span>Add Task</span>
          </Button>
        </div>
      </div>

      {/* Main Gantt Card (single clean horizontal scrollbar below rows) */}
      {scheduled.length > 0 ? (
        <div className="rounded-[12px] border border-white/10 bg-Secondary overflow-hidden min-w-0 flex flex-col">
          <div
            ref={scrollRef}
            onWheel={handleWheel}
            className="gantt-scroll w-full overflow-x-auto overflow-y-hidden pb-3"
          >
            <div style={{ width: `${GANTT_LABEL_COL_WIDTH + totalWidth}px` }} className="flex flex-col">
              {/* Two-tier Sticky Header */}
              <div
                style={{ height: `${GANTT_HEADER_HEIGHT}px` }}
                className="flex border-b border-white/10 bg-primary-light/70 select-none"
              >
                <div
                  style={{ width: `${GANTT_LABEL_COL_WIDTH}px` }}
                  className="sticky left-0 z-30 shrink-0 border-r border-white/10 bg-primary-light px-4 flex items-center justify-between"
                >
                  <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider leading-none">
                    Task ({scheduled.length})
                  </span>
                </div>

                <div style={{ width: `${totalWidth}px` }} className="relative shrink-0 flex flex-col">
                  {/* Top tier: Month & Year (or Year in Month zoom) */}
                  <div className="h-[25px] relative border-b border-white/5">
                    {headerGroups.map((g) => (
                      <div
                        key={g.key}
                        style={{
                          left: `${g.startIdx * pxPerDay}px`,
                          width: `${g.span * pxPerDay}px`,
                        }}
                        className="absolute inset-y-0 border-r border-white/10 px-2.5 flex items-center overflow-hidden"
                      >
                        <span className="text-[11px] font-semibold text-text-primary/90 truncate leading-none">
                          {g.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Second tier: scale-dependent ticks */}
                  <div className="h-[29px] relative">
                    {subTicks.map((t) => (
                      <div
                        key={t.key}
                        style={{ left: `${t.leftPx}px`, width: `${t.widthPx}px` }}
                        className={cn(
                          "absolute inset-y-0 border-r border-white/5 flex flex-col items-center justify-center overflow-hidden",
                          t.isWeekend && "bg-black/25",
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
                        {t.subLabel && !t.isToday && (
                          <span className="text-[9px] leading-none text-text-secondary/80 mt-0.5">
                            {t.subLabel}
                          </span>
                        )}
                      </div>
                    ))}

                    {/* Today pill anchored cleanly on the bottom edge of header */}
                    {todayOffsetPx >= 0 && todayOffsetPx <= totalWidth && (
                      <span
                        aria-hidden="true"
                        style={{ left: `${todayOffsetPx + pxPerDay / 2}px` }}
                        className="pointer-events-none absolute bottom-0 -translate-x-1/2 rounded-t-[4px] bg-Selected px-1.5 py-0.5 text-[9px] font-bold leading-none text-black z-30 shadow"
                      >
                        Today
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Synchronized Body Rows + Vertical Lines + Dependencies */}
              <div
                style={{ minHeight: `${bodyMinHeight}px` }}
                className="relative flex flex-col bg-Secondary"
              >
                {/* Background guides + Today line + SVG Dependency Overlay across timeline canvas */}
                <div
                  style={{ left: `${GANTT_LABEL_COL_WIDTH}px`, width: `${totalWidth}px` }}
                  className="pointer-events-none absolute inset-y-0 z-0"
                >
                  {zoom === "day" &&
                    days.map((d, idx) => (
                      <div
                        key={`bg-${idx}`}
                        style={{ left: `${idx * pxPerDay}px`, width: `${pxPerDay}px` }}
                        className={cn(
                          "absolute inset-y-0 border-r border-white/5",
                          (d.getDay() === 0 || d.getDay() === 6) && "bg-black/20"
                        )}
                      />
                    ))}

                  {zoom !== "day" &&
                    subTicks.map((t) => (
                      <div
                        key={`guide-${t.key}`}
                        style={{ left: `${t.leftPx}px` }}
                        className="absolute inset-y-0 w-px bg-white/5"
                      />
                    ))}

                  {/* Vertical Today Marker extending cleanly to bottom */}
                  {todayOffsetPx >= 0 && todayOffsetPx <= totalWidth && (
                    <div
                      aria-hidden="true"
                      style={{ left: `${todayOffsetPx + pxPerDay / 2}px` }}
                      className="absolute inset-y-0 w-[1.5px] bg-Selected/90 z-10"
                    />
                  )}

                  {/* Finish-to-start SVG Dependency Connectors (renders only when real links exist) */}
                  {connectors.length > 0 && (
                    <svg
                      width={totalWidth}
                      height={Math.max(bodyMinHeight, scheduled.length * GANTT_ROW_HEIGHT)}
                      className="absolute top-0 left-0 pointer-events-none z-[5]"
                      aria-hidden="true"
                    >
                      <defs>
                        <marker
                          id="gantt-arrow"
                          viewBox="0 0 8 8"
                          refX="7"
                          refY="4"
                          markerWidth="6"
                          markerHeight="6"
                          orient="auto-start-reverse"
                        >
                          <path d="M 0 1 L 7 4 L 0 7 z" fill="rgba(255,255,255,0.55)" />
                        </marker>
                      </defs>
                      {connectors.map((c) => (
                        <path
                          key={c.key}
                          d={c.path}
                          fill="none"
                          stroke={c.color}
                          strokeOpacity={0.65}
                          strokeWidth={1.5}
                          markerEnd="url(#gantt-arrow)"
                        />
                      ))}
                    </svg>
                  )}
                </div>

                {/* Task Rows (shared fixed height keeps left & right locked) */}
                {scheduled.map(({ task, range }) => {
                  const style = getStatusStyle(task);
                  return (
                    <div
                      key={task.id}
                      style={{ height: `${GANTT_ROW_HEIGHT}px` }}
                      className="flex items-stretch border-b border-white/5 last:border-b-0"
                    >
                      {/* Sticky Left Task Cell */}
                      <button
                        type="button"
                        onClick={() => openSheet("task", task)}
                        title={task.task_title}
                        style={{ width: `${GANTT_LABEL_COL_WIDTH}px` }}
                        className="sticky left-0 z-20 shrink-0 border-r border-white/10 bg-Secondary hover:bg-primary-light px-3.5 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
                      >
                        <span
                          className={cn("size-2 rounded-full shrink-0", style.dotClass)}
                          aria-hidden="true"
                        />
                        <span className="flex-1 min-w-0 text-xs font-medium text-text-primary line-clamp-2 leading-snug">
                          {task.task_title}
                        </span>
                        <TaskAssigneeAvatar assignees={task.assign_to} size={20} />
                        <span className="text-[11px] text-text-secondary tabular-nums shrink-0 leading-none">
                          {range.durationDays}d
                        </span>
                      </button>

                      {/* Right Timeline Row Track */}
                      <div
                        style={{ width: `${totalWidth}px` }}
                        className="relative shrink-0"
                      >
                        <GanttBar
                          task={task}
                          range={range}
                          windowStart={windowStart}
                          pxPerDay={pxPerDay}
                          isSaving={Boolean(savingIds[task.id])}
                          onOpen={(t) => openSheet("task", t)}
                          onCommitDates={commitDates}
                          onPreviewChange={handlePreviewChange}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer Bar directly beneath single scrollbar */}
          <div className="border-t border-white/10 bg-primary-light/40 px-4 py-2 text-[11px] text-text-secondary flex flex-wrap items-center justify-between gap-2">
            <span>
              Drag a bar to reschedule · drag edges to resize · click a bar to edit
            </span>
            <span className="tabular-nums font-medium">
              {scheduled.length} scheduled
              {unscheduled.length > 0 ? ` · ${unscheduled.length} unscheduled` : ""}
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-[12px] border border-dashed border-white/15 bg-Secondary/60 px-6 py-12 text-center space-y-2.5">
          <CalendarPlus className="size-8 mx-auto text-text-secondary" />
          <h4 className="font-semibold">
            {searchQuery.trim()
              ? `No scheduled tasks match "${searchQuery.trim()}"`
              : "No scheduled tasks yet"}
          </h4>
          <p className="text-sm text-text-secondary">
            {searchQuery.trim()
              ? "Try a different keyword or clear the search filter."
              : "Assign start and due dates to the unscheduled tasks below to see them on the Gantt chart."}
          </p>
          {searchQuery.trim() && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSearchQuery("")}
              className="border-white/15 bg-Secondary hover:bg-primary-light cursor-pointer"
            >
              Clear search
            </Button>
          )}
        </div>
      )}

      {/* Collapsible Unscheduled Section */}
      {unscheduled.length > 0 && (
        <div className="rounded-[12px] border border-white/10 bg-Secondary overflow-hidden">
          <button
            type="button"
            onClick={() => setShowUnscheduled((v) => !v)}
            aria-expanded={showUnscheduled}
            className="w-full px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-primary-light/60 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold">
              {showUnscheduled ? (
                <ChevronDown className="size-4 shrink-0 text-text-secondary" />
              ) : (
                <ChevronRight className="size-4 shrink-0 text-text-secondary" />
              )}
              <CalendarPlus className="size-4 shrink-0 text-text-secondary" />
              <span>Unscheduled Tasks ({unscheduled.length})</span>
            </span>
            <span className="text-xs text-text-secondary">
              Missing start or due date
            </span>
          </button>

          {showUnscheduled && (
            <div className="divide-y divide-white/5 border-t border-white/10 px-4">
              {unscheduled.map((task) => {
                const style = getStatusStyle(task);
                const busy = Boolean(savingIds[task.id]);
                return (
                  <div
                    key={task.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2"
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
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        disabled={busy}
                        onClick={() => handleQuickSchedule(task)}
                        className="h-7 px-2.5 text-xs bg-primary-light hover:bg-Selected hover:text-black cursor-pointer"
                      >
                        {busy ? "Scheduling..." : "Schedule (3d from today)"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openSheet("task", task)}
                        className="h-7 px-2.5 text-xs border-white/15 bg-transparent hover:bg-primary-light cursor-pointer"
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
