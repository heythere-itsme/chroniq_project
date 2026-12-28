"use client";

import type { taskType } from "@/index";
import { cn } from "@/lib/utils";
import { addDays, differenceInCalendarDays, format } from "date-fns";
import { AlertTriangle, GripVertical } from "lucide-react";
import React, { useRef, useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { emitMascot, useMascotStore } from "@/lib/utils/mascotStore";
import {
  formatRangeLabel,
  getStatusStyle,
  getTaskProgressPercent,
  type NormalizedTaskRange,
} from "./gantt-utils";

type DragMode = "move" | "resize-start" | "resize-end";

type DragState = {
  mode: DragMode;
  startX: number;
  moved: boolean;
  origStart: Date;
  origEnd: Date;
  previewStart: Date;
  previewEnd: Date;
};

type GanttBarProps = {
  task: taskType;
  range: NormalizedTaskRange;
  windowStart: Date;
  pxPerDay: number;
  isSaving?: boolean;
  showProgressLabel?: boolean;
  onOpen: (task: taskType) => void;
  onCommitDates: (task: taskType, start: Date, end: Date) => void;
  onPreviewChange?: (
    taskId: string,
    preview: { start: Date; end: Date } | null
  ) => void;
};

const DRAG_CLICK_THRESHOLD_PX = 4;

export const GanttBar = ({
  task,
  range,
  windowStart,
  pxPerDay,
  isSaving = false,
  showProgressLabel = true,
  onOpen,
  onCommitDates,
  onPreviewChange,
}: GanttBarProps) => {
  const dragRef = useRef<DragState | null>(null);
  const [preview, setPreview] = useState<{
    start: Date;
    end: Date;
    mode: DragMode;
  } | null>(null);

  const activeStart = preview?.start ?? range.start;
  const activeEnd = preview?.end ?? range.end;
  const durationDays = differenceInCalendarDays(activeEnd, activeStart) + 1;
  const leftPx = differenceInCalendarDays(activeStart, windowStart) * pxPerDay;
  const widthPx = Math.max(22, durationDays * pxPerDay);

  const showGrips = widthPx >= 42;
  const showTitle = widthPx >= 72;
  const showDuration = widthPx >= 115;

  const progress = getTaskProgressPercent(task);
  const style = getStatusStyle(task);
  const assigneeLabel =
    Array.isArray(task.assign_to) && task.assign_to.length > 0
      ? task.assign_to.map((u) => u.user_name || "Member").join(", ")
      : null;

  const beginDrag = (e: React.PointerEvent<HTMLElement>, mode: DragMode) => {
    if (isSaving || e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    dragRef.current = {
      mode,
      startX: e.clientX,
      moved: false,
      origStart: range.start,
      origEnd: range.end,
      previewStart: range.start,
      previewEnd: range.end,
    };
    setPreview({ start: range.start, end: range.end, mode });
    emitMascot("gantt:drag_start");
  };

  const updateDrag = (e: React.PointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d) return;
    e.stopPropagation();

    const deltaPx = e.clientX - d.startX;
    if (Math.abs(deltaPx) >= DRAG_CLICK_THRESHOLD_PX) d.moved = true;

    const deltaDays = Math.round(deltaPx / pxPerDay);
    let nextStart = d.origStart;
    let nextEnd = d.origEnd;

    if (d.mode === "move") {
      nextStart = addDays(d.origStart, deltaDays);
      nextEnd = addDays(d.origEnd, deltaDays);
    } else if (d.mode === "resize-start") {
      const candidate = addDays(d.origStart, deltaDays);
      nextStart = candidate <= d.origEnd ? candidate : d.origEnd;
    } else if (d.mode === "resize-end") {
      const candidate = addDays(d.origEnd, deltaDays);
      nextEnd = candidate >= d.origStart ? candidate : d.origStart;
    }

    if (
      nextStart.getTime() !== d.previewStart.getTime() ||
      nextEnd.getTime() !== d.previewEnd.getTime()
    ) {
      d.previewStart = nextStart;
      d.previewEnd = nextEnd;
      setPreview({ start: nextStart, end: nextEnd, mode: d.mode });
      onPreviewChange?.(task.id, { start: nextStart, end: nextEnd });
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLElement>, cancelled = false) => {
    const d = dragRef.current;
    if (!d) return;
    e.stopPropagation();

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    dragRef.current = null;
    setPreview(null);
    onPreviewChange?.(task.id, null);

    if (cancelled) {
      if (useMascotStore.getState().mood === "focused") {
        useMascotStore.getState().setMood("idle");
      }
      return;
    }

    const changed =
      d.previewStart.getTime() !== d.origStart.getTime() ||
      d.previewEnd.getTime() !== d.origEnd.getTime();

    if (changed) {
      onCommitDates(task, d.previewStart, d.previewEnd);
    } else {
      if (useMascotStore.getState().mood === "focused") {
        useMascotStore.getState().setMood("idle");
      }
      if (!d.moved && d.mode === "move") {
        onOpen(task);
      }
    }
  };

  const handleBarKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (isSaving) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen(task);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      onCommitDates(task, addDays(range.start, -1), addDays(range.end, -1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      onCommitDates(task, addDays(range.start, 1), addDays(range.end, 1));
    }
  };

  const handleResizeKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    side: "start" | "end"
  ) => {
    if (isSaving) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    e.stopPropagation();
    const delta = e.key === "ArrowLeft" ? -1 : 1;

    if (side === "start") {
      const nextStart = addDays(range.start, delta);
      if (nextStart <= range.end) {
        onCommitDates(task, nextStart, range.end);
      }
    } else {
      const nextEnd = addDays(range.end, delta);
      if (nextEnd >= range.start) {
        onCommitDates(task, range.start, nextEnd);
      }
    }
  };

  const isDragging = preview !== null;

  return (
    <Tooltip open={isDragging ? false : undefined}>
      <TooltipTrigger asChild>
        <div
          role="group"
          tabIndex={0}
          aria-label={`${task.task_title}, ${formatRangeLabel(
            activeStart,
            activeEnd
          )}, ${durationDays} day${durationDays === 1 ? "" : "s"}, ${progress}% complete, ${style.label}. Press arrow keys to shift dates or Enter to edit.`}
          aria-busy={isSaving}
          onPointerDown={(e) => beginDrag(e, "move")}
          onPointerMove={updateDrag}
          onPointerUp={(e) => endDrag(e, false)}
          onPointerCancel={(e) => endDrag(e, true)}
          onKeyDown={handleBarKeyDown}
          style={{ left: `${leftPx}px`, width: `${widthPx}px` }}
          className={cn(
            "group absolute top-1/2 -translate-y-1/2 h-[34px] rounded-[7px] border select-none touch-none overflow-visible transition-shadow flex items-center",
            style.trackClass,
            style.borderClass,
            isDragging
              ? "cursor-grabbing ring-2 ring-Selected z-30 shadow-lg"
              : "cursor-grab hover:shadow-md hover:brightness-110 z-10",
            isSaving && "opacity-60 pointer-events-none"
          )}
        >
          {/* Thin solid progress track along bottom inside edge */}
          <div className="pointer-events-none absolute inset-x-[1px] bottom-0 h-[3px] rounded-b-[6px] overflow-hidden bg-black/25">
            <div
              className={cn("h-full transition-[width] duration-150", style.fillClass)}
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Left resize grip handle */}
          <button
            type="button"
            aria-label={`Resize start date for ${task.task_title}`}
            onPointerDown={(e) => beginDrag(e, "resize-start")}
            onPointerMove={updateDrag}
            onPointerUp={(e) => endDrag(e, false)}
            onPointerCancel={(e) => endDrag(e, true)}
            onKeyDown={(e) => handleResizeKeyDown(e, "start")}
            className={cn(
              "h-full shrink-0 rounded-l-[6px] cursor-ew-resize z-20 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors",
              showGrips ? "w-5" : "w-2.5 absolute left-0"
            )}
          >
            {showGrips && <GripVertical className="size-3.5 shrink-0" />}
          </button>

          {/* Bar title + duration */}
          {showTitle && (
            <div className="relative z-10 flex flex-1 min-w-0 items-center justify-between gap-2 px-1 pointer-events-none">
              <span className="inline-flex items-center gap-1 min-w-0">
                {range.wasInverted && (
                  <AlertTriangle
                    className="size-3.5 shrink-0 text-hold-accent"
                    aria-hidden="true"
                  />
                )}
                <span className="truncate text-xs font-semibold text-white leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]">
                  {task.task_title}
                </span>
              </span>
              {showDuration && (
                <span className="shrink-0 text-[11px] font-medium text-white/80 tabular-nums leading-none">
                  {durationDays}d
                </span>
              )}
            </div>
          )}

          {/* Right resize grip handle */}
          <button
            type="button"
            aria-label={`Resize due date for ${task.task_title}`}
            onPointerDown={(e) => beginDrag(e, "resize-end")}
            onPointerMove={updateDrag}
            onPointerUp={(e) => endDrag(e, false)}
            onPointerCancel={(e) => endDrag(e, true)}
            onKeyDown={(e) => handleResizeKeyDown(e, "end")}
            className={cn(
              "h-full shrink-0 rounded-r-[6px] cursor-ew-resize z-20 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors",
              showGrips ? "w-5" : "w-2.5 absolute right-0"
            )}
          >
            {showGrips && <GripVertical className="size-3.5 shrink-0" />}
          </button>

          {/* Progress % label positioned cleanly to the right of the bar */}
          {showProgressLabel && progress > 0 && (
            <span className="pointer-events-none absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 text-[11px] font-medium text-text-secondary tabular-nums whitespace-nowrap leading-none">
              {progress}%
            </span>
          )}

          {/* Live drag readout tooltip */}
          {isDragging && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[5px] bg-primary-dark border border-white/20 px-2 py-1 text-[11px] font-medium text-text-primary shadow-md pointer-events-none z-40 leading-none">
              {format(activeStart, "MMM d")} – {format(activeEnd, "MMM d")} ({durationDays}d)
            </div>
          )}
        </div>
      </TooltipTrigger>

      <TooltipContent side="top" sideOffset={8} className="max-w-[270px]">
        <div className="space-y-1 text-left">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold text-white leading-tight">{task.task_title}</p>
            <span className="shrink-0 rounded-[4px] bg-white/10 px-1.5 py-0.5 text-[10px] font-medium">
              {style.label}
            </span>
          </div>
          <p className="text-[11px] text-text-secondary">
            {formatRangeLabel(range.start, range.end)} · {range.durationDays} day
            {range.durationDays === 1 ? "" : "s"}
          </p>
          <p className="text-[11px] text-text-secondary">
            Progress: <span className="text-text-primary font-medium">{progress}%</span>
            {assigneeLabel ? ` · ${assigneeLabel}` : ""}
          </p>
          {range.wasInverted && (
            <p className="text-[11px] text-hold-accent">
              End date was earlier than start date — drag to fix.
            </p>
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  );
};
