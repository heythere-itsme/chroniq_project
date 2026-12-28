"use client";

import type { taskType } from "@/index";
import { cn } from "@/lib/utils";
import { useSheetStore } from "@/lib/utils/SheetContext";
import { updateTaskDates, updateTaskStatus } from "@/lib/utils/TasknMeet";
import { useQueryClient } from "@tanstack/react-query";
import { addDays, differenceInCalendarDays, startOfDay } from "date-fns";
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Columns3,
  Crosshair,
  GanttChart,
  Plus,
  Search,
  X,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { InlineErrorState } from "../ui/async-state";
import { Button } from "../ui/button";
import { GanttBar } from "./GanttBar";
import {
  TaskBoardColumnsSkeleton,
  TaskBoardGanttSkeleton,
} from "./TaskSkeletons";
import {
  buildTimelineHeaders,
  computeTimelineWindow,
  DAY_PX_BY_ZOOM,
  formatLocalISODate,
  GANTT_HEADER_HEIGHT,
  GANTT_LABEL_COL_WIDTH,
  GANTT_ROW_HEIGHT,
  type GanttZoom,
  getNormalizedStatus,
  getShortRangeLabel,
  getStatusStyle,
  getTaskProgressPercent,
  normalizeTaskRange,
  TASK_STATUS_COLUMNS,
} from "./gantt-utils";
import { TaskAssigneeAvatar } from "./TaskAvatar";
import { emitMascot } from "@/lib/utils/mascotStore";

type BoardMode = "columns" | "gantt";
type PriorityFilter = "All" | "High" | "Low";

type TaskBoardProps = {
  tasks: taskType[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
};

export const TaskBoard = ({
  tasks,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
}: TaskBoardProps) => {
  const { openSheet } = useSheetStore();
  const queryClient = useQueryClient();

  const [mode, setMode] = useState<BoardMode>("columns");
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("All");
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dropTargetStatus, setDropTargetStatus] = useState<
    taskType["activity_status"] | null
  >(null);
  const [collapsedLanes, setCollapsedLanes] = useState<Record<string, boolean>>({});
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});
  const [swimlaneZoom, setSwimlaneZoom] = useState<GanttZoom>("week");

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const hasAutoScrolledRef = useRef(false);
  const didDragCardRef = useRef(false);
  const today = useMemo(() => startOfDay(new Date()), []);

  const filteredTasks = useMemo(() => {
    const active = tasks.filter((t) => !t.is_deleted);
    const needle = searchQuery.trim().toLowerCase();

    return active.filter((t) => {
      if (priorityFilter !== "All" && t.task_priority !== priorityFilter) return false;
      if (!needle) return true;
      return (
        t.task_title.toLowerCase().includes(needle) ||
        (t.task_description ?? "").toLowerCase().includes(needle)
      );
    });
  }, [tasks, searchQuery, priorityFilter]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<taskType["activity_status"], taskType[]> = {
      "Not Started": [],
      "In Progress": [],
      Completed: [],
    };
    for (const task of filteredTasks) {
      grouped[getNormalizedStatus(task)].push(task);
    }
    return grouped;
  }, [filteredTasks]);

  const commitStatusChange = useCallback(
    async (task: taskType, targetStatus: taskType["activity_status"]) => {
      const currentStatus = getNormalizedStatus(task);
      if (currentStatus === targetStatus) return;

      const nextCompleted = targetStatus === "Completed";
      const nextProgress = nextCompleted
        ? 100
        : currentStatus === "Completed"
        ? 50
        : undefined;

      const previousTasks = queryClient.getQueryData<taskType[]>(["tasks"]);
      setSavingIds((prev) => ({ ...prev, [task.id]: true }));

      queryClient.setQueryData<taskType[]>(["tasks"], (old) =>
        (old ?? []).map((t) =>
          t.id === task.id
            ? {
                ...t,
                activity_status: targetStatus,
                is_completed: nextCompleted,
                ...(typeof nextProgress === "number"
                  ? { completion_per: nextProgress }
                  : {}),
              }
            : t
        )
      );

      const res = await updateTaskStatus({
        id: task.id,
        activity_status: targetStatus,
        is_completed: nextCompleted,
        completion_per: nextProgress,
      });

      setSavingIds((prev) => {
        const copy = { ...prev };
        delete copy[task.id];
        return copy;
      });

      if (!res.ok) {
        if (previousTasks) queryClient.setQueryData(["tasks"], previousTasks);
        emitMascot("api:error");
        toast.error(`Failed to move task: ${res.error ?? "Unknown error"}`);
        return;
      }

      emitMascot("board:move", { status: targetStatus });
      toast.success(`Moved "${task.task_title}" to ${targetStatus}`);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    [queryClient]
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

      const res = await updateTaskDates({
        id: task.id,
        start_date: startIso,
        end_date: endIso,
      });

      setSavingIds((prev) => {
        const copy = { ...prev };
        delete copy[task.id];
        return copy;
      });

      if (!res.ok) {
        if (previousTasks) queryClient.setQueryData(["tasks"], previousTasks);
        emitMascot("api:error");
        toast.error(`Failed to update dates: ${res.error ?? "Unknown error"}`);
        return;
      }

      const prevRange = normalizeTaskRange(task);
      const nextDays =
        differenceInCalendarDays(
          nextEnd >= nextStart ? nextEnd : nextStart,
          nextStart <= nextEnd ? nextStart : nextEnd
        ) + 1;
      if (prevRange && prevRange.durationDays !== nextDays) {
        emitMascot("gantt:resize", { days: nextDays });
      } else {
        emitMascot("gantt:reschedule");
      }
      toast.success(`Updated "${task.task_title}" (${startIso} → ${endIso})`);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    [queryClient]
  );

  // Shared Gantt window math for Gantt Board mode
  const pxPerDay = DAY_PX_BY_ZOOM[swimlaneZoom];
  const allScheduledRanges = useMemo(() => {
    const out = [];
    for (const t of filteredTasks) {
      const r = normalizeTaskRange(t);
      if (r) out.push(r);
    }
    return out;
  }, [filteredTasks]);

  const { windowStart, totalDays } = useMemo(
    () => computeTimelineWindow(allScheduledRanges, swimlaneZoom, today),
    [allScheduledRanges, swimlaneZoom, today]
  );

  const totalWidth = totalDays * pxPerDay;
  const todayOffsetPx = differenceInCalendarDays(today, windowStart) * pxPerDay;

  const days = useMemo(
    () => Array.from({ length: totalDays }, (_, idx) => addDays(windowStart, idx)),
    [totalDays, windowStart]
  );

  const { headerGroups, subTicks } = useMemo(
    () => buildTimelineHeaders(days, swimlaneZoom, pxPerDay, today),
    [days, swimlaneZoom, pxPerDay, today]
  );

  const scrollToToday = useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      const el = scrollRef.current;
      if (!el) return;
      const visible = Math.max(200, el.clientWidth - GANTT_LABEL_COL_WIDTH);
      const target = Math.max(0, todayOffsetPx - visible * 0.35);
      el.scrollTo({ left: target, behavior });
    },
    [todayOffsetPx]
  );

  useEffect(() => {
    if (mode !== "gantt" || isLoading) return;
    const id = requestAnimationFrame(() => {
      scrollToToday(hasAutoScrolledRef.current ? "smooth" : "auto");
      hasAutoScrolledRef.current = true;
    });
    return () => cancelAnimationFrame(id);
  }, [mode, swimlaneZoom, isLoading, scrollToToday]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    if (e.shiftKey && Math.abs(e.deltaY) > 0 && Math.abs(e.deltaX) === 0) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    }
  };

  return (
    <div className="pt-3 space-y-4 min-w-0">
      {/* Board Header (always mounted immediately) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold leading-none">Task Board</h3>

        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {/* Search */}
          <div className="flex items-center gap-2 h-9 px-2.5 rounded-[8px] border border-white/10 bg-Secondary focus-within:border-Selected/60 transition-colors w-full sm:w-[200px] min-w-0">
            <Search className="size-4 text-text-secondary shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search board tasks"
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

          {/* Priority Filter */}
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
            className="h-9 rounded-[8px] border border-white/10 bg-Secondary px-2.5 text-xs font-medium text-text-primary cursor-pointer focus:border-Selected/60 focus:outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          {/* View Switcher Toggle */}
          <div
            role="group"
            aria-label="Board view mode"
            className="inline-flex h-9 items-center rounded-[8px] border border-white/10 bg-Secondary p-1 gap-0.5"
          >
            <button
              type="button"
              aria-pressed={mode === "columns"}
              onClick={() => setMode("columns")}
              className={cn(
                "h-full px-2.5 inline-flex items-center justify-center gap-1.5 text-xs font-medium rounded-[6px] leading-none transition-colors cursor-pointer whitespace-nowrap",
                mode === "columns"
                  ? "bg-Selected text-black font-semibold"
                  : "text-text-secondary hover:text-text-primary hover:bg-primary-light"
              )}
            >
              <Columns3 className="size-3.5 shrink-0" />
              <span>Columns</span>
            </button>
            <button
              type="button"
              aria-pressed={mode === "gantt"}
              onClick={() => setMode("gantt")}
              className={cn(
                "h-full px-2.5 inline-flex items-center justify-center gap-1.5 text-xs font-medium rounded-[6px] leading-none transition-colors cursor-pointer whitespace-nowrap",
                mode === "gantt"
                  ? "bg-Selected text-black font-semibold"
                  : "text-text-secondary hover:text-text-primary hover:bg-primary-light"
              )}
            >
              <GanttChart className="size-3.5 shrink-0" />
              <span>Gantt Board</span>
            </button>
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

      {/* Body: Error / Skeleton / Columns / Gantt Board */}
      {isError ? (
        <InlineErrorState
          title="Unable to load task board"
          message={errorMessage}
          onRetry={onRetry}
        />
      ) : isLoading ? (
        mode === "columns" ? (
          <TaskBoardColumnsSkeleton />
        ) : (
          <TaskBoardGanttSkeleton />
        )
      ) : mode === "columns" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0 items-start animate-fade-in-fast">
          {TASK_STATUS_COLUMNS.map((col) => {
            const colTasks = tasksByStatus[col.key];
            const isOver = dropTargetStatus === col.key;

            return (
              <section
                key={col.key}
                aria-label={`${col.label} column`}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dropTargetStatus !== col.key) setDropTargetStatus(col.key);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setDropTargetStatus(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropTargetStatus(null);
                  const droppedId = e.dataTransfer.getData("text/plain") || draggedTaskId;
                  setDraggedTaskId(null);
                  if (!droppedId) return;
                  const task = tasks.find((t) => t.id === droppedId);
                  if (task) commitStatusChange(task, col.key);
                }}
                className={cn(
                  "rounded-[12px] border bg-Secondary/75 p-3 flex flex-col gap-3 min-h-[300px] min-w-0 transition-colors",
                  isOver ? `${col.accentBorder} bg-primary-light/60` : "border-white/10"
                )}
              >
                {/* Column Header */}
                <header className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={cn("size-2.5 rounded-full shrink-0", col.dotClass)} />
                    <h4 className="text-sm font-semibold truncate">{col.label}</h4>
                    <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums leading-none shrink-0", col.badgeBg)}>
                      {colTasks.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openSheet("task")}
                    aria-label={`Add task to ${col.label}`}
                    className="rounded-[6px] p-1 text-text-secondary hover:text-text-primary hover:bg-primary-light transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="size-4" />
                  </button>
                </header>

                {/* Cards */}
                <div className="flex flex-col gap-2.5 min-w-0">
                  {colTasks.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => openSheet("task")}
                      className="rounded-[10px] border border-dashed border-white/10 hover:border-white/25 bg-primary-dark/40 px-4 py-8 text-center space-y-1.5 cursor-pointer transition-colors"
                    >
                      <p className="text-xs font-medium text-text-secondary">
                        No tasks here yet
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-Selected">
                        <Plus className="size-3.5" /> Add task
                      </span>
                    </button>
                  ) : (
                    colTasks.map((task) => {
                      const range = normalizeTaskRange(task);
                      const progress = getTaskProgressPercent(task);
                      const style = getStatusStyle(task);
                      const isBusy = Boolean(savingIds[task.id]);

                      return (
                        <article
                          key={task.id}
                          role="button"
                          tabIndex={0}
                          aria-label={`Edit task: ${task.task_title}`}
                          draggable={!isBusy}
                          onDragStart={(e) => {
                            didDragCardRef.current = true;
                            e.dataTransfer.setData("text/plain", task.id);
                            e.dataTransfer.effectAllowed = "move";
                            setDraggedTaskId(task.id);
                          }}
                          onDragEnd={() => {
                            setDraggedTaskId(null);
                            setDropTargetStatus(null);
                            setTimeout(() => {
                              didDragCardRef.current = false;
                            }, 0);
                          }}
                          onClick={(e) => {
                            if (didDragCardRef.current) return;
                            openSheet("task", task, e.currentTarget);
                          }}
                          onKeyDown={(e) => {
                            if (e.target !== e.currentTarget) return;
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              openSheet("task", task, e.currentTarget);
                            }
                          }}
                          className={cn(
                            "rounded-[10px] border border-white/10 bg-primary-light hover:border-white/25 hover:bg-button-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected p-3 space-y-2.5 cursor-pointer transition-colors duration-150 min-w-0",
                            draggedTaskId === task.id && "opacity-45 scale-[0.98]",
                            isBusy && "opacity-60 pointer-events-none"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="text-sm font-semibold text-text-primary leading-snug line-clamp-2 min-w-0 flex-1">
                              {task.task_title}
                            </h5>
                            <span
                              className={cn(
                                "shrink-0 rounded-[4px] px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                                task.task_priority === "High"
                                  ? "bg-alert-accent/15 text-alert-accent"
                                  : "bg-hold-accent/15 text-hold-accent"
                              )}
                            >
                              {task.task_priority}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-secondary">
                            <span className="inline-flex items-center gap-1 min-w-0">
                              <CalendarDays className="size-3.5 shrink-0" />
                              <span className="truncate">
                                {range
                                  ? getShortRangeLabel(range.start, range.end)
                                  : "Unscheduled"}
                              </span>
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              {range && (
                                <span className="rounded-[4px] bg-Secondary px-1.5 py-0.5 text-[10px] font-medium tabular-nums leading-none">
                                  {range.durationDays}d
                                </span>
                              )}
                              <TaskAssigneeAvatar assignees={task.assign_to} size={20} />
                            </div>
                          </div>

                          {/* Compact inline Gantt progress bar */}
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full bg-Secondary overflow-hidden">
                              <div
                                className={cn(
                                  "h-full rounded-full transition-[width] duration-150",
                                  style.fillClass
                                )}
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-text-secondary tabular-nums leading-none shrink-0 w-7 text-right">
                              {progress}%
                            </span>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3 min-w-0 animate-fade-in-fast">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => scrollToToday("smooth")}
              className="h-8 px-2.5 border-white/10 bg-Secondary hover:bg-primary-light text-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <Crosshair className="size-3.5 shrink-0" />
              Today
            </Button>
            <div className="inline-flex h-8 items-center rounded-[8px] border border-white/10 bg-Secondary p-0.5 gap-0.5">
              {(["week", "month"] as GanttZoom[]).map((z) => (
                <button
                  key={z}
                  type="button"
                  aria-pressed={swimlaneZoom === z}
                  onClick={() => setSwimlaneZoom(z)}
                  className={cn(
                    "h-full px-2.5 text-xs font-medium rounded-[6px] capitalize leading-none transition-colors cursor-pointer",
                    swimlaneZoom === z
                      ? "bg-Selected text-black font-semibold"
                      : "text-text-secondary hover:text-text-primary hover:bg-primary-light"
                  )}
                >
                  {z}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[12px] border border-white/10 bg-Secondary overflow-hidden flex flex-col">
            <div
              ref={scrollRef}
              onWheel={handleWheel}
              className="gantt-scroll w-full overflow-x-auto overflow-y-hidden pb-3"
            >
              <div
                style={{ width: `${GANTT_LABEL_COL_WIDTH + totalWidth}px` }}
                className="flex flex-col"
              >
                {/* Shared Two-tier Header */}
                <div
                  style={{ height: `${GANTT_HEADER_HEIGHT}px` }}
                  className="flex border-b border-white/10 bg-primary-light/70 select-none"
                >
                  <div
                    style={{ width: `${GANTT_LABEL_COL_WIDTH}px` }}
                    className="sticky left-0 z-30 shrink-0 border-r border-white/10 bg-primary-light px-4 flex items-center"
                  >
                    <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider leading-none">
                      Swimlanes ({filteredTasks.length})
                    </span>
                  </div>
                  <div
                    style={{ width: `${totalWidth}px` }}
                    className="relative shrink-0 flex flex-col"
                  >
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
                    <div className="h-[29px] relative">
                      {subTicks.map((t) => (
                        <div
                          key={t.key}
                          style={{ left: `${t.leftPx}px`, width: `${t.widthPx}px` }}
                          className="absolute inset-y-0 border-r border-white/5 flex items-center justify-center overflow-hidden"
                        >
                          <span className="text-[11px] text-text-secondary font-medium truncate px-1 leading-none">
                            {t.label}
                          </span>
                        </div>
                      ))}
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

                {/* Swimlanes */}
                <div className="relative flex flex-col min-h-[168px]">
                  <div
                    style={{ left: `${GANTT_LABEL_COL_WIDTH}px`, width: `${totalWidth}px` }}
                    className="pointer-events-none absolute inset-y-0 z-0"
                  >
                    {subTicks.map((t) => (
                      <div
                        key={`sg-${t.key}`}
                        style={{ left: `${t.leftPx}px` }}
                        className="absolute inset-y-0 w-px bg-white/5"
                      />
                    ))}
                    {todayOffsetPx >= 0 && todayOffsetPx <= totalWidth && (
                      <div
                        aria-hidden="true"
                        style={{ left: `${todayOffsetPx + pxPerDay / 2}px` }}
                        className="absolute inset-y-0 w-[1.5px] bg-Selected/90 z-10"
                      />
                    )}
                  </div>

                  {TASK_STATUS_COLUMNS.map((lane) => {
                    const laneTasks = tasksByStatus[lane.key];
                    const scheduledLane = laneTasks
                      .map((task) => ({ task, range: normalizeTaskRange(task) }))
                      .filter(
                        (e): e is { task: taskType; range: NonNullable<typeof e.range> } =>
                          e.range !== null
                      )
                      .sort((a, b) => a.range.start.getTime() - b.range.start.getTime());
                    const isCollapsed = Boolean(collapsedLanes[lane.key]);

                    return (
                      <div key={lane.key} className="border-b border-white/10 last:border-b-0">
                        {/* Swimlane header row */}
                        <div className="flex h-9 bg-primary-dark/50 border-b border-white/5">
                          <button
                            type="button"
                            onClick={() =>
                              setCollapsedLanes((prev) => ({
                                ...prev,
                                [lane.key]: !prev[lane.key],
                              }))
                            }
                            aria-expanded={!isCollapsed}
                            style={{ width: `${GANTT_LABEL_COL_WIDTH}px` }}
                            className="sticky left-0 z-20 shrink-0 border-r border-white/10 bg-primary-dark px-3 flex items-center justify-between gap-2 text-left hover:bg-primary-light/70 transition-colors cursor-pointer"
                          >
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              {isCollapsed ? (
                                <ChevronRight className="size-3.5 shrink-0 text-text-secondary" />
                              ) : (
                                <ChevronDown className="size-3.5 shrink-0 text-text-secondary" />
                              )}
                              <span
                                className={cn("size-2 rounded-full shrink-0", lane.dotClass)}
                              />
                              <span className="text-xs font-semibold truncate">
                                {lane.label}
                              </span>
                            </span>
                            <span className="text-[11px] text-text-secondary tabular-nums shrink-0">
                              {laneTasks.length}
                            </span>
                          </button>
                          <div style={{ width: `${totalWidth}px` }} className="shrink-0" />
                        </div>

                        {/* Lane task rows */}
                        {!isCollapsed &&
                          (scheduledLane.length === 0 ? (
                            <div className="flex h-11 items-center">
                              <div
                                style={{ width: `${GANTT_LABEL_COL_WIDTH}px` }}
                                className="sticky left-0 z-20 h-full shrink-0 border-r border-white/10 bg-Secondary px-4 flex items-center text-[11px] text-text-secondary"
                              >
                                {laneTasks.length > 0
                                  ? `${laneTasks.length} unscheduled`
                                  : "No tasks here yet"}
                              </div>
                              <div style={{ width: `${totalWidth}px` }} className="shrink-0" />
                            </div>
                          ) : (
                            scheduledLane.map(({ task, range }) => (
                              <div
                                key={task.id}
                                style={{ height: `${GANTT_ROW_HEIGHT}px` }}
                                className="flex items-stretch border-b border-white/5 last:border-b-0"
                              >
                                <button
                                  type="button"
                                  onClick={(e) => openSheet("task", task, e.currentTarget)}
                                  title={task.task_title}
                                  style={{ width: `${GANTT_LABEL_COL_WIDTH}px` }}
                                  className="sticky left-0 z-20 shrink-0 border-r border-white/10 bg-Secondary hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-Selected px-3.5 flex items-center gap-2 text-left transition-colors cursor-pointer"
                                >
                                  <span className="flex-1 min-w-0 text-xs font-medium line-clamp-2 leading-snug">
                                    {task.task_title}
                                  </span>
                                  <TaskAssigneeAvatar assignees={task.assign_to} size={20} />
                                  <span className="text-[11px] text-text-secondary tabular-nums shrink-0">
                                    {range.durationDays}d
                                  </span>
                                </button>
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
                                  />
                                </div>
                              </div>
                            ))
                          ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 bg-primary-light/40 px-4 py-2 text-[11px] text-text-secondary flex flex-wrap items-center justify-between gap-2">
              <span>
                Drag a bar to reschedule · drag edges to resize · click a bar to edit
              </span>
              <span className="tabular-nums font-medium">
                {allScheduledRanges.length} scheduled
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
