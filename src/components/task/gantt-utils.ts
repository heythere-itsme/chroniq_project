import type { taskType } from "@/index";
import {
  addDays,
  differenceInCalendarDays,
  format,
  isValid,
  startOfDay,
} from "date-fns";

export type GanttZoom = "day" | "week" | "month";

export const ZOOM_OPTIONS: Array<{ value: GanttZoom; label: string; pxPerDay: number }> = [
  { value: "day", label: "Day", pxPerDay: 44 },
  { value: "week", label: "Week", pxPerDay: 22 },
  { value: "month", label: "Month", pxPerDay: 9 },
];

export const DAY_PX_BY_ZOOM: Record<GanttZoom, number> = {
  day: 44,
  week: 22,
  month: 9,
};

const ISO_DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parses a date string or Date into local midnight without UTC off-by-one shifts.
 */
export function parseLocalDate(value?: string | Date | null): Date | null {
  if (!value) return null;

  if (value instanceof Date) {
    return isValid(value) ? startOfDay(value) : null;
  }

  const trimmed = value.trim();
  const dateOnlyMatch = ISO_DATE_ONLY.exec(trimmed);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    const local = new Date(Number(y), Number(m) - 1, Number(d));
    return isValid(local) ? startOfDay(local) : null;
  }

  // Handle ISO timestamp prefixes like "2026-12-28T00:00:00Z" safely when midnight UTC or regular dates.
  const parsed = new Date(trimmed);
  return isValid(parsed) ? startOfDay(parsed) : null;
}

/**
 * Formats a local Date into a YYYY-MM-DD string suitable for Postgres `date` columns.
 */
export function formatLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export type NormalizedTaskRange = {
  start: Date;
  end: Date;
  durationDays: number;
  wasInverted: boolean;
};

/**
 * Normalizes a task's date range. Returns null when either start or end is missing/invalid.
 * If end < start, swaps visually and flags `wasInverted` so the UI can warn the user.
 */
export function normalizeTaskRange(task: taskType): NormalizedTaskRange | null {
  const rawStart = parseLocalDate(task.start_date);
  const rawEnd = parseLocalDate(task.end_date);

  if (!rawStart || !rawEnd) {
    return null;
  }

  if (rawEnd < rawStart) {
    return {
      start: rawEnd,
      end: rawStart,
      durationDays: differenceInCalendarDays(rawStart, rawEnd) + 1,
      wasInverted: true,
    };
  }

  return {
    start: rawStart,
    end: rawEnd,
    durationDays: differenceInCalendarDays(rawEnd, rawStart) + 1,
    wasInverted: false,
  };
}

export function getTaskProgressPercent(task: taskType): number {
  if (task.is_completed || task.activity_status === "Completed") return 100;
  const numeric = Number(task.completion_per);
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(0, Math.min(100, Math.round(numeric)));
}

export function getStatusStyle(task: taskType): {
  label: string;
  trackClass: string;
  fillClass: string;
  dotClass: string;
  borderClass: string;
  textClass: string;
} {
  if (task.is_completed || task.activity_status === "Completed") {
    return {
      label: "Completed",
      trackClass: "bg-Selected/25",
      fillClass: "bg-Selected/70",
      dotClass: "bg-Selected",
      borderClass: "border-Selected/80",
      textClass: "text-white",
    };
  }

  if (task.activity_status === "In Progress") {
    return {
      label: "In Progress",
      trackClass: "bg-hold-accent/20",
      fillClass: "bg-hold-accent/55",
      dotClass: "bg-hold-accent",
      borderClass: "border-hold-accent/80",
      textClass: "text-white",
    };
  }

  if (task.activity_status === "Not Started") {
    return {
      label: "Not Started",
      trackClass: "bg-alert-accent/20",
      fillClass: "bg-alert-accent/55",
      dotClass: "bg-alert-accent",
      borderClass: "border-alert-accent/80",
      textClass: "text-white",
    };
  }

  return {
    label: task.activity_status || "Scheduled",
    trackClass: "bg-block-accent/20",
    fillClass: "bg-block-accent/55",
    dotClass: "bg-block-accent",
    borderClass: "border-block-accent/70",
    textClass: "text-white",
  };
}

export function computeTimelineWindow(
  ranges: NormalizedTaskRange[],
  zoom: GanttZoom,
  today: Date = startOfDay(new Date())
): { windowStart: Date; windowEnd: Date; totalDays: number } {
  const paddingDays = zoom === "day" ? 21 : zoom === "week" ? 35 : 60;
  let minDate = addDays(today, -paddingDays);
  let maxDate = addDays(today, paddingDays * 2);

  for (const r of ranges) {
    const paddedStart = addDays(r.start, -Math.ceil(paddingDays / 2));
    const paddedEnd = addDays(r.end, Math.ceil(paddingDays / 2));
    if (paddedStart < minDate) minDate = paddedStart;
    if (paddedEnd > maxDate) maxDate = paddedEnd;
  }

  // Cap extreme windows (~3 years) to keep DOM rendering snappy.
  const maxSpan = 1095;
  const totalDays = Math.min(maxSpan, differenceInCalendarDays(maxDate, minDate) + 1);
  const clampedEnd = addDays(minDate, totalDays - 1);

  return { windowStart: minDate, windowEnd: clampedEnd, totalDays };
}

export function formatRangeLabel(start: Date, end: Date): string {
  const sameYear = start.getFullYear() === end.getFullYear();
  if (differenceInCalendarDays(end, start) === 0) {
    return format(start, "MMM d, yyyy");
  }
  return sameYear
    ? `${format(start, "MMM d")} – ${format(end, "MMM d, yyyy")}`
    : `${format(start, "MMM d, yyyy")} – ${format(end, "MMM d, yyyy")}`;
}
