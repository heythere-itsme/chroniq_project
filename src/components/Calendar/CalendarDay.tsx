"use client";
import type { meetingType, taskType } from "@/index";
import { cn } from "@/lib/utils";
import { isSameDay, isToday } from "date-fns";
import React, { useMemo } from "react";

type CalendarItem = taskType | meetingType;

export default function CalendarDay({
  date,
  isCurrentMonth,
  tasks = [],
  onClick,
}: {
  date: Date;
  isCurrentMonth: boolean;
  tasks: CalendarItem[];
  onClick?: () => void;
}) {
  const isTodayDate = isToday(date);

  const dayTasks = useMemo(() => {
    return tasks.filter((task) => {
      const itemDate = "end_date" in task ? task.end_date : task.date_time;
      return (
        Boolean(itemDate) &&
        isSameDay(new Date(itemDate), date) &&
        !task.is_completed &&
        !task.is_deleted
      );
    });
  }, [tasks, date]);

  const visibleTasks = dayTasks.slice(0, 4);
  const extraCount = dayTasks.length - visibleTasks.length;

  const renderTaskIndicator = (task: CalendarItem) => {
    const isTask = "task_title" in task;
    return (
      <div key={task.id} className="flex items-center gap-1.5 min-w-0">
        <div
          className={`size-2 rounded-full shrink-0 ${
            isTask ? "bg-green-500" : "bg-red-500"
          }`}
        />
        <span className="truncate text-xs leading-normal">{isTask ? task.task_title : task.title}</span>
      </div>
    );
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "p-2.5 rounded-[8px] min-h-[104px] m-0.5 flex flex-col gap-1.5 min-w-0 overflow-hidden hover:bg-primary-dark cursor-pointer border border-white/5 transition-colors",
        isCurrentMonth ? "bg-Secondary" : "bg-primary-light/70"
      )}
    >
      <span
        className={cn(
          "text-xs font-semibold leading-none self-start px-1.5 py-0.5 rounded-[4px]",
          isTodayDate && "bg-Selected !text-black font-bold"
        )}
      >
        {date.getDate()}
      </span>

      <div className="space-y-1 min-w-0 w-full">
        {visibleTasks.map(renderTaskIndicator)}
        {extraCount > 0 && (
          <span className="block text-[11px] text-text-secondary leading-normal">+{extraCount} more</span>
        )}
      </div>
    </div>
  );
}
