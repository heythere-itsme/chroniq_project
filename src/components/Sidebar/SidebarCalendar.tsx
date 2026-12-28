"use client";

import type { meetingType, taskType } from "@/index";
import { useData } from "@/lib/(fetchings)/fetchClient";
import { cn } from "@/lib/utils";
import { useSheetStore } from "@/lib/utils/SheetContext";
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import React, { useMemo, useState } from "react";

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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

const SidebarCalendar = () => {
  const { openSheet } = useSheetStore();
  const { data: meetings = [] } = useData({
    table: "meetings",
    date: "date_time",
  });
  const { data: tasks = [] } = useData({ table: "tasks", date: "end_date" });

  const today = useMemo(() => startOfDay(new Date()), []);
  const [currentMonth, setCurrentMonth] = useState<Date>(() => startOfMonth(today));
  const [selectedDate, setSelectedDate] = useState<Date>(today);

  const { tasksByDay, meetingsByDay } = useMemo(() => {
    const tMap = new Map<string, taskType[]>();
    const mMap = new Map<string, meetingType[]>();

    for (const t of tasks as taskType[]) {
      if (t.is_deleted || t.is_completed) continue;
      const key = toLocalDayKey(t.end_date);
      if (!key) continue;
      const arr = tMap.get(key) ?? [];
      arr.push(t);
      tMap.set(key, arr);
    }

    for (const m of meetings as meetingType[]) {
      if (m.is_deleted || m.is_completed) continue;
      const key = toLocalDayKey(m.date_time);
      if (!key) continue;
      const arr = mMap.get(key) ?? [];
      arr.push(m);
      mMap.set(key, arr);
    }

    return { tasksByDay: tMap, meetingsByDay: mMap };
  }, [tasks, meetings]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const weeks: Date[][] = [];
  let cursor = gridStart;
  while (cursor <= gridEnd) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(cursor);
      cursor = addDays(cursor, 1);
    }
    weeks.push(week);
  }

  const selectedKey = format(selectedDate, "yyyy-MM-dd");
  const selectedTasks = tasksByDay.get(selectedKey) ?? [];
  const selectedMeetings = meetingsByDay.get(selectedKey) ?? [];
  const agendaItems: Array<
    | { kind: "task"; id: string; title: string; meta: string; task: taskType }
    | { kind: "meeting"; id: string; title: string; meta: string; meeting: meetingType }
  > = [
    ...selectedTasks.map((t) => ({
      kind: "task" as const,
      id: `t-${t.id}`,
      title: t.task_title,
      meta: t.activity_status,
      task: t,
    })),
    ...selectedMeetings.map((m) => ({
      kind: "meeting" as const,
      id: `m-${m.id}`,
      title: m.title,
      meta: new Date(m.date_time).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      meeting: m,
    })),
  ];

  const visibleAgenda = agendaItems.slice(0, 4);
  const isTodaySelected = isSameDay(selectedDate, today);

  const handleGoToday = () => {
    setCurrentMonth(startOfMonth(today));
    setSelectedDate(today);
  };

  return (
    <section
      aria-label="Calendar and daily agenda"
      className="rounded-[12px] border border-white/10 bg-Secondary p-3.5 space-y-3"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-text-primary truncate">
          {format(currentMonth, "MMMM yyyy")}
        </h4>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            aria-label="Previous month"
            className="inline-flex size-6 items-center justify-center rounded-[6px] text-text-secondary hover:bg-primary-light hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 cursor-pointer"
          >
            <ChevronLeft className="size-3.5 shrink-0" />
          </button>
          <button
            type="button"
            onClick={handleGoToday}
            className="h-6 rounded-[6px] border border-white/10 bg-primary-light px-2 text-[11px] font-medium text-text-primary hover:bg-button-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 cursor-pointer leading-none"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            aria-label="Next month"
            className="inline-flex size-6 items-center justify-center rounded-[6px] text-text-secondary hover:bg-primary-light hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 cursor-pointer"
          >
            <ChevronRight className="size-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* Mon-Sun Grid */}
      <div className="space-y-1">
        <div className="grid grid-cols-7 gap-1 text-center pb-0.5">
          {weekDays.map((wd) => (
            <span
              key={wd}
              className="text-[10px] font-medium uppercase tracking-wide text-text-secondary/80 select-none"
            >
              {wd}
            </span>
          ))}
        </div>

        <div className="space-y-1">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="grid grid-cols-7 gap-1">
              {week.map((d) => {
                const dateKey = format(d, "yyyy-MM-dd");
                const inMonth = isSameMonth(d, monthStart);
                const isTodayCell = isSameDay(d, today);
                const isSelected = isSameDay(d, selectedDate);
                const hasTask = tasksByDay.has(dateKey);
                const hasMeeting = meetingsByDay.has(dateKey);

                return (
                  <button
                    key={dateKey}
                    type="button"
                    aria-label={`${format(d, "PPPP")}${hasTask ? ", has tasks" : ""}${hasMeeting ? ", has meetings" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedDate(d);
                      if (!inMonth) setCurrentMonth(startOfMonth(d));
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center rounded-[7px] h-8 w-full border text-xs tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected cursor-pointer",
                      inMonth
                        ? "border-transparent bg-primary-dark/45 text-text-primary hover:bg-primary-light"
                        : "border-transparent bg-transparent text-text-secondary/35 hover:bg-white/[0.03] hover:text-text-secondary/70",
                      isTodayCell &&
                        "bg-Selected/18 border-Selected/60 text-Selected font-semibold hover:bg-Selected/25",
                      isSelected &&
                        !isTodayCell &&
                        "bg-primary-light border-white/25 ring-1 ring-white/20 text-text-primary font-semibold",
                      isSelected && isTodayCell && "ring-1 ring-Selected/45"
                    )}
                  >
                    <span className="leading-none">{format(d, "d")}</span>
                    <span className="flex items-center justify-center gap-0.5 h-1.5 mt-0.5">
                      {hasTask && (
                        <span
                          className="size-1 rounded-full bg-Selected"
                          aria-hidden="true"
                        />
                      )}
                      {hasMeeting && (
                        <span
                          className="size-1 rounded-full bg-hold-accent"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Selected Date Agenda Strip */}
      <div className="border-t border-white/[0.08] pt-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold text-text-secondary truncate">
            {isTodaySelected
              ? `Today · ${format(selectedDate, "MMM d")}`
              : `Scheduled · ${format(selectedDate, "MMM d")}`}
          </p>
          {agendaItems.length > 0 && (
            <span className="text-[10px] font-medium text-text-secondary tabular-nums shrink-0">
              {agendaItems.length}
            </span>
          )}
        </div>

        {visibleAgenda.length === 0 ? (
          <p className="text-xs text-text-secondary/80 py-1">
            No tasks scheduled for this day.
          </p>
        ) : (
          <ul className="space-y-1">
            {visibleAgenda.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={(e) => {
                    if (item.kind === "task") {
                      openSheet("task", item.task, e.currentTarget);
                    } else {
                      openSheet("meeting", item.meeting, e.currentTarget);
                    }
                  }}
                  className="w-full flex items-center gap-2 rounded-[6px] px-2 py-1.5 text-left hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full shrink-0",
                      item.kind === "task" ? "bg-Selected" : "bg-hold-accent"
                    )}
                  />
                  <span className="flex-1 min-w-0 truncate text-xs text-text-primary">
                    {item.title}
                  </span>
                  <span className="text-[10px] text-text-secondary tabular-nums shrink-0">
                    {item.meta}
                  </span>
                </button>
              </li>
            ))}
            {agendaItems.length > visibleAgenda.length && (
              <li className="px-2 text-[10px] text-text-secondary tabular-nums">
                +{agendaItems.length - visibleAgenda.length} more
              </li>
            )}
          </ul>
        )}
      </div>
    </section>
  );
};

export default SidebarCalendar;
