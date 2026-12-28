import type { taskType } from "@/index";
import {
  addDays,
  differenceInCalendarDays,
  format,
  isValid,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";

export type GanttZoom = "day" | "week" | "month";

export const GANTT_ROW_HEIGHT = 54;
export const GANTT_HEADER_HEIGHT = 54;
export const GANTT_LABEL_COL_WIDTH = 240;

export const ZOOM_OPTIONS: Array<{ value: GanttZoom; label: string; pxPerDay: number }> = [
  { value: "day", label: "Day", pxPerDay: 46 },
  { value: "week", label: "Week", pxPerDay: 24 },
  { value: "month", label: "Month", pxPerDay: 10 },
];

export const DAY_PX_BY_ZOOM: Record<GanttZoom, number> = {
  day: 46,
  week: 24,
  month: 10,
};

export const TASK_STATUS_COLUMNS: Array<{
  key: taskType["activity_status"];
  label: string;
  dotClass: string;
  accentBorder: string;
  badgeBg: string;
}> = [
  {
    key: "Not Started",
    label: "Not Started",
    dotClass: "bg-alert-accent",
    accentBorder: "border-alert-accent/50",
    badgeBg: "bg-alert-accent/15 text-alert-accent",
  },
  {
    key: "In Progress",
    label: "In Progress",
    dotClass: "bg-hold-accent",
    accentBorder: "border-hold-accent/50",
    badgeBg: "bg-hold-accent/15 text-hold-accent",
  },
  {
    key: "Completed",
    label: "Completed",
    dotClass: "bg-Selected",
    accentBorder: "border-Selected/50",
    badgeBg: "bg-Selected/15 text-Selected",
  },
];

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
  strokeColor: string;
} {
  if (task.is_completed || task.activity_status === "Completed") {
    return {
      label: "Completed",
      trackClass: "bg-Selected/20",
      fillClass: "bg-Selected",
      dotClass: "bg-Selected",
      borderClass: "border-Selected/75",
      strokeColor: "rgba(93, 168, 122, 0.85)",
    };
  }

  if (task.activity_status === "In Progress") {
    return {
      label: "In Progress",
      trackClass: "bg-hold-accent/15",
      fillClass: "bg-hold-accent",
      dotClass: "bg-hold-accent",
      borderClass: "border-hold-accent/70",
      strokeColor: "rgba(210, 162, 86, 0.85)",
    };
  }

  if (task.activity_status === "Not Started") {
    return {
      label: "Not Started",
      trackClass: "bg-alert-accent/15",
      fillClass: "bg-alert-accent",
      dotClass: "bg-alert-accent",
      borderClass: "border-alert-accent/70",
      strokeColor: "rgba(201, 111, 107, 0.85)",
    };
  }

  return {
    label: task.activity_status || "Scheduled",
    trackClass: "bg-block-accent/15",
    fillClass: "bg-block-accent",
    dotClass: "bg-block-accent",
    borderClass: "border-block-accent/70",
    strokeColor: "rgba(142, 151, 148, 0.85)",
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

  const maxSpan = 1095;
  const totalDays = Math.min(maxSpan, differenceInCalendarDays(maxDate, minDate) + 1);
  const clampedEnd = addDays(minDate, totalDays - 1);

  return { windowStart: minDate, windowEnd: clampedEnd, totalDays };
}

export type HeaderGroup = {
  label: string;
  startIdx: number;
  span: number;
  key: string;
};

export type SubTick = {
  key: string;
  leftPx: number;
  widthPx: number;
  label: string;
  subLabel?: string;
  isWeekend: boolean;
  isToday: boolean;
};

export function buildTimelineHeaders(
  days: Date[],
  zoom: GanttZoom,
  pxPerDay: number,
  today: Date
): { headerGroups: HeaderGroup[]; subTicks: SubTick[] } {
  const headerGroups: HeaderGroup[] = [];

  if (zoom === "month") {
    for (let i = 0; i < days.length; i++) {
      const d = days[i];
      const key = String(d.getFullYear());
      const last = headerGroups[headerGroups.length - 1];
      if (last && last.key === key) last.span += 1;
      else headerGroups.push({ label: key, startIdx: i, span: 1, key });
    }
  } else {
    for (let i = 0; i < days.length; i++) {
      const d = days[i];
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const last = headerGroups[headerGroups.length - 1];
      if (last && last.key === key) last.span += 1;
      else headerGroups.push({ label: format(d, "MMMM yyyy"), startIdx: i, span: 1, key });
    }
  }

  const subTicks: SubTick[] = [];
  if (zoom === "day") {
    for (let idx = 0; idx < days.length; idx++) {
      const d = days[idx];
      const dow = d.getDay();
      subTicks.push({
        key: d.toISOString(),
        leftPx: idx * pxPerDay,
        widthPx: pxPerDay,
        label: format(d, "d"),
        subLabel: format(d, "EEEEE"),
        isWeekend: dow === 0 || dow === 6,
        isToday: differenceInCalendarDays(d, today) === 0,
      });
    }
  } else if (zoom === "week") {
    for (let i = 0; i < days.length; i++) {
      const d = days[i];
      if (i === 0 || d.getTime() === startOfWeek(d, { weekStartsOn: 1 }).getTime()) {
        const endIdx = Math.min(days.length, i + (7 - ((d.getDay() + 6) % 7)));
        subTicks.push({
          key: `w-${i}`,
          leftPx: i * pxPerDay,
          widthPx: (endIdx - i) * pxPerDay,
          label: `Wk ${format(d, "w")} · ${format(d, "MMM d")}`,
          isWeekend: false,
          isToday: false,
        });
      }
    }
  } else {
    for (let i = 0; i < days.length; i++) {
      const d = days[i];
      if (i === 0 || d.getTime() === startOfMonth(d).getTime()) {
        let j = i + 1;
        while (j < days.length && days[j].getMonth() === d.getMonth()) j++;
        subTicks.push({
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
  }

  return { headerGroups, subTicks };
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

export function getShortRangeLabel(start: Date, end: Date): string {
  if (differenceInCalendarDays(end, start) === 0) {
    return format(start, "MMM d");
  }
  return `${format(start, "MMM d")} – ${format(end, "MMM d")}`;
}

export function getUserInitials(name?: string | null): string {
  if (!name) return "?";
  return (
    name
      .trim()
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

export type DependencyConnector = {
  key: string;
  path: string;
  color: string;
};

/**
 * Computes curved finish-to-start SVG bezier paths between scheduled tasks only when
 * explicit `dependencies` references exist in the task data.
 */
export function buildDependencyConnectors(
  items: Array<{ task: taskType; range: NormalizedTaskRange; rowIndex: number }>,
  windowStart: Date,
  pxPerDay: number,
  rowHeight: number = GANTT_ROW_HEIGHT,
  previewRanges?: Record<string, { start: Date; end: Date }>
): DependencyConnector[] {
  const byId = new Map<string, { range: NormalizedTaskRange; rowIndex: number; task: taskType }>();
  for (const item of items) {
    byId.set(item.task.id, item);
  }

  const connectors: DependencyConnector[] = [];

  for (const succ of items) {
    const deps = succ.task.dependencies;
    if (!Array.isArray(deps) || deps.length === 0) continue;

    const succOverride = previewRanges?.[succ.task.id];
    const succStart = succOverride?.start ?? succ.range.start;
    const x2 = differenceInCalendarDays(succStart, windowStart) * pxPerDay;
    const y2 = succ.rowIndex * rowHeight + rowHeight / 2;

    for (const predId of deps) {
      const pred = byId.get(predId);
      if (!pred || pred.task.id === succ.task.id) continue;

      const predOverride = previewRanges?.[pred.task.id];
      const predStart = predOverride?.start ?? pred.range.start;
      const predEnd = predOverride?.end ?? pred.range.end;
      const predDays = differenceInCalendarDays(predEnd, predStart) + 1;
      const predWidth = Math.max(20, predDays * pxPerDay);
      const x1 = differenceInCalendarDays(predStart, windowStart) * pxPerDay + predWidth;
      const y1 = pred.rowIndex * rowHeight + rowHeight / 2;

      const curveOffset = Math.max(16, Math.min(40, Math.abs(x2 - x1) * 0.45));
      const d =
        x2 >= x1 + 8
          ? `M ${x1} ${y1} C ${x1 + curveOffset} ${y1}, ${x2 - curveOffset} ${y2}, ${x2 - 2} ${y2}`
          : `M ${x1} ${y1} C ${x1 + 20} ${y1}, ${x1 + 20} ${(y1 + y2) / 2}, ${(x1 + x2) / 2} ${(y1 + y2) / 2} S ${x2 - 20} ${y2}, ${x2 - 2} ${y2}`;

      connectors.push({
        key: `${pred.task.id}->${succ.task.id}`,
        path: d,
        color: getStatusStyle(pred.task).strokeColor,
      });
    }
  }

  return connectors;
}

export function getNormalizedStatus(task: taskType): taskType["activity_status"] {
  if (task.is_completed || task.activity_status === "Completed") return "Completed";
  if (task.activity_status === "In Progress") return "In Progress";
  return "Not Started";
}

export function isValidImageUrl(value?: string | null): boolean {
  if (!value) return false;
  if (value.startsWith("/")) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
