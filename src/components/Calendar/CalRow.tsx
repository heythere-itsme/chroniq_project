"use client";

import { ArrowRight, SquareArrowOutUpRight } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
import { meetingType, taskType } from "@/index";
import { useSheetStore } from "@/lib/utils/SheetContext";

const formatDate = (date: string | Date, opts: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleString("en-GB", opts);

const CalRow = ({ task } : {task : taskType | meetingType}) => {
  const isTask = "task_title" in task;
  const {openSheet} = useSheetStore()

  const formattedStart = isTask
  ? formatDate(task.start_date, { month: "short", day: "2-digit" })
  : null;

const formattedEnd = isTask
  ? formatDate(task.end_date, { month: "short", day: "2-digit" })
  : null;

const formattedMeetDate = !isTask
  ? formatDate(task.date_time, { month: "short", day: "2-digit" })
  : null;

const formattedMeetTime = !isTask
  ? new Date(task.date_time).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  : null;

  return (
    <div className="px-3 flex flex-wrap sm:flex-nowrap gap-3 bg-primary-light border border-white/5 rounded-[8px] w-full min-w-0 items-center justify-between py-2.5">
      <div className={cn("min-w-0 flex-1")}>
        <h4 className="truncate font-semibold text-sm">
          {isTask ? task.task_title : task.title}
        </h4>
      </div>

      {isTask ? (
        <span className="flex items-center gap-1.5 text-xs text-text-secondary shrink-0 whitespace-nowrap">
          {formattedStart} <ArrowRight className="size-3.5 shrink-0" /> {formattedEnd}
        </span>
      ) : (
        <span className="flex items-center gap-1.5 text-xs text-text-secondary shrink-0 whitespace-nowrap">
          {formattedMeetDate} @ {formattedMeetTime}
        </span>
      )}

      <span className="text-xs text-text-secondary truncate max-w-[160px]">
        {isTask ? task.task_description : task.venue}
      </span>

      <button
        type="button"
        aria-label={`Open ${isTask ? "task" : "meeting"}`}
        onClick={() => openSheet(`${isTask ? "task" : "meeting"}`, task)}
        className="rounded-[6px] p-1 text-text-secondary hover:text-text-primary hover:bg-Secondary transition-colors shrink-0 cursor-pointer"
      >
        <SquareArrowOutUpRight className="size-4" />
      </button>
    </div>
  );
};

export default CalRow;
