import {
  ArrowRightIcon,
  Ellipsis,
  PanelRightOpen,
  SquarePen,
  Trash,
} from "lucide-react";
import React from "react";
import Tags from "./tags";
import { useSSubTasks } from "@/lib/(fetchings)/fetchClient";
import { Checkbox } from "../ui/checkbox";
import { handleCheck, handleDelete } from "@/lib/utils/TasknMeet";
import { taskType } from "@/index";
import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQueryClient } from "@tanstack/react-query";
import { useSheetStore } from "@/lib/utils/SheetContext";

const INTERACTIVE_SELECTOR =
  'button, a, input, select, textarea, [role="checkbox"], [role="menuitem"], [data-slot="checkbox"]';

function isNestedInteractive(
  target: EventTarget | null,
  currentTarget: EventTarget | null
) {
  if (!(target instanceof HTMLElement)) return false;
  const hit = target.closest(INTERACTIVE_SELECTOR);
  return Boolean(hit && hit !== currentTarget);
}

const getStatusTag = (task : taskType) => {
  switch (task.activity_status) {
    case "Not Started":
      return (
        <Tags
          name="Not Started"
          color="rgba(201, 111, 107, 0.16)"
          dotcolor="#c96f6b"
        />
      );
    case "In Progress":
      return (
        <Tags
          name="In Progress"
          color="rgba(110, 156, 196, 0.16)"
          dotcolor="#6e9cc4"
        />
      );
    case "Completed":
      return (
        <Tags
          name="Completed"
          color="rgba(93, 168, 122, 0.18)"
          dotcolor="#5da87a"
        />
      );
    default:
      return null;
  }
};
const dateFxn = (task : taskType) => {
  const date_end = new Date(task.end_date).toLocaleString("en-GB", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const date_start = new Date(task.start_date).toLocaleString("en-GB", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  return { date_end, date_start };
};

export const TaskRowOverview = ({ data }: { data: taskType }) => {
  const { data: fetchedSubTask } = useSSubTasks({ Tid: data?.id });
  const { date_end, date_start } = dateFxn(data);
  const { openSheet } = useSheetStore();
  const query = useQueryClient();

  const handleOpen = (el: HTMLElement) => openSheet("task", data, el);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Edit task: ${data.task_title}`}
      onClick={(e) => {
        if (isNestedInteractive(e.target, e.currentTarget)) return;
        handleOpen(e.currentTarget);
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen(e.currentTarget);
        }
      }}
      className="group rounded-[8px] px-4 w-full min-w-0 bg-Secondary border border-white/5 hover:border-white/15 hover:bg-primary-light/60 active:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 cursor-pointer pt-2.5 pb-3 space-y-2"
    >
      {/* Upper */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2.5 items-center min-w-0">
          <Checkbox
            aria-label={`Mark "${data.task_title}" as ${data.is_completed ? "incomplete" : "complete"}`}
            className="hover:bg-Selected hover:opacity-70 bg-white h-5 w-5 !rounded-[4px] shrink-0"
            checked={data.is_completed}
            onClick={(e) => {
              e.stopPropagation();
              handleCheck({ task: data, table: "tasks", query });
            }}
          />
          <h4 className="truncate font-medium px-1 min-w-0 max-w-[260px]">
            {data.task_title}
          </h4>
        </div>

        <div className="flex flex-wrap gap-1.5 items-center">
          <div>{getStatusTag(data)}</div>
          <div>
            {data.task_priority == "High" ? (
              <Tags
                name="High"
                color="rgba(93, 168, 122, 0.18)"
                dotcolor="#5da87a"
              />
            ) : (
              <Tags
                name="Low"
                color="rgba(210, 162, 86, 0.18)"
                dotcolor="#d2a256"
              />
            )}
          </div>
        </div>

        <div className="flex gap-1.5 items-center text-xs text-text-secondary shrink-0">
          <h4 className="text-sm">{date_start}</h4>
          <ArrowRightIcon size={14} />
          <h4 className="text-sm">{date_end}</h4>
        </div>
      </div>
      {/* Lower */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="truncate text-sm !text-text-secondary min-w-0 flex-1">
          {data.task_description}
        </h4>
        <div className="flex items-center gap-3 shrink-0">
          {Array.isArray(fetchedSubTask) && fetchedSubTask.length > 0 && (
            <Tags name="SubTasks" color="hsl(0,0%,15%)" />
          )}
          <h4 className="text-sm tabular-nums">{data.completion_per}% Completed</h4>
          <button
            type="button"
            aria-label={`Open details for ${data.task_title}`}
            title="Open details"
            onClick={(e) => {
              e.stopPropagation();
              const row = e.currentTarget.closest('[role="button"]') as HTMLElement | null;
              openSheet("task", data, row ?? e.currentTarget);
            }}
            className="rounded-[5px] p-1 text-text-secondary group-hover:text-text-primary hover:bg-white/10 transition-colors duration-150 cursor-pointer"
          >
            <PanelRightOpen className="size-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const TaskRowList = ({ data }: { data: taskType }) => {
  const { date_start, date_end } = dateFxn(data);
  const { openSheet } = useSheetStore();
  const query = useQueryClient();

  const handleOpen = (el: HTMLElement) => openSheet("task", data, el);

  return (
    <div className="flex items-center justify-between w-full gap-2 min-w-0">
      <div
        role="button"
        tabIndex={0}
        aria-label={`Edit task: ${data.task_title}`}
        onClick={(e) => {
          if (isNestedInteractive(e.target, e.currentTarget)) return;
          handleOpen(e.currentTarget);
        }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpen(e.currentTarget);
          }
        }}
        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 w-full min-w-0 bg-Secondary border border-white/5 hover:border-white/15 hover:bg-primary-light/60 active:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 cursor-pointer px-3 rounded-[8px] py-2"
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Checkbox
            aria-label={`Mark "${data.task_title}" as ${data.is_completed ? "incomplete" : "complete"}`}
            className="bg-white border-black !rounded-[4px] hover:!bg-Selected border size-5 shrink-0"
            checked={data.is_completed}
            onClick={(e) => {
              e.stopPropagation();
              handleCheck({ task: data, table: "tasks", query });
            }}
          />
          <h4 className="truncate min-w-0 text-sm font-medium">{data.task_title}</h4>
        </div>
        <div className="flex flex-wrap gap-1.5 items-center shrink-0">
          {data.task_priority == "High" ? (
            <Tags
              name="High"
              color="rgba(93, 168, 122, 0.18)"
              dotcolor="#5da87a"
            />
          ) : (
            <Tags
              name="Low"
              color="rgba(210, 162, 86, 0.18)"
              dotcolor="#d2a256"
            />
          )}
          {getStatusTag(data)}
        </div>
        <div className="flex gap-1.5 items-center text-xs text-text-secondary shrink-0 whitespace-nowrap">
          <span>{date_start}</span>
          <ArrowRightIcon className="size-3.5 shrink-0" />
          <span>{date_end}</span>
        </div>

        <span className="text-xs font-medium tabular-nums shrink-0 w-10 text-right">{data.completion_per}%</span>
        {Array.isArray(data.assign_to) && data.assign_to.length > 0 && (
          <div className="flex gap-1 shrink-0">
            {data.assign_to.map((user) => (
              <Image
                key={user.id}
                src={user.avatar_url}
                alt={user.user_name}
                width={28}
                height={28}
                className="size-7 rounded-full border object-cover shrink-0"
              />
            ))}
          </div>
        )}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Task actions"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center justify-center bg-Secondary border border-white/5 rounded-[8px] size-8 shrink-0 cursor-pointer hover:bg-primary-light transition-colors"
          >
            <Ellipsis className="size-4" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          onClick={(e) => e.stopPropagation()}
          className="bg-Secondary border border-white/10 space-y-1"
        >
          <DropdownMenuItem onClick={() => openSheet("task", data)} className="cursor-pointer gap-2">
            <SquarePen className="size-4 shrink-0" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              handleDelete({ data: data, table: "tasks", query })
            }
            className="cursor-pointer gap-2"
          >
            <Trash className="size-4 shrink-0" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export const TaskRowComp = ({ data }: { data: taskType }) => {
  const { date_start, date_end } = dateFxn(data);
  const { openSheet } = useSheetStore();
  const query = useQueryClient();
  const completion = data.completed_at
    ? new Date(data.completed_at).toLocaleString('en-GB', {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    : "—";

  const handleOpen = (el: HTMLElement) => openSheet("task", data, el);

  return (
    <div className="flex items-center justify-between w-full gap-2 min-w-0">
      <div
        role="button"
        tabIndex={0}
        aria-label={`View or edit completed task: ${data.task_title}`}
        onClick={(e) => {
          if (isNestedInteractive(e.target, e.currentTarget)) return;
          handleOpen(e.currentTarget);
        }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpen(e.currentTarget);
          }
        }}
        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 w-full min-w-0 bg-Secondary border border-white/5 hover:border-white/15 hover:bg-primary-light/60 active:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 cursor-pointer px-3 rounded-[8px] py-2"
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Checkbox
            aria-label={`Mark "${data.task_title}" as ${data.is_completed ? "incomplete" : "complete"}`}
            className="border-black size-5 shrink-0"
            checked={data.is_completed}
            onClick={(e) => {
              e.stopPropagation();
              handleCheck({ task: data, table: "tasks", query });
            }}
          />
          <h4 className="truncate min-w-0 text-sm font-medium">{data.task_title}</h4>
        </div>
        <div className="flex gap-1.5 items-center shrink-0">
          {data.task_priority == "High" ? (
            <Tags
              name="High"
              color="rgba(93, 168, 122, 0.18)"
              dotcolor="#5da87a"
            />
          ) : (
            <Tags
              name="Low"
              color="rgba(210, 162, 86, 0.18)"
              dotcolor="#d2a256"
            />
          )}
        </div>
        <div className="flex gap-1.5 items-center text-xs text-text-secondary shrink-0 whitespace-nowrap">
          <span>{date_start}</span>
          <ArrowRightIcon className="size-3.5 shrink-0" />
          <span>{date_end}</span>
        </div>
        <span className="text-xs text-text-secondary whitespace-nowrap shrink-0 tabular-nums">{completion}</span>
        {Array.isArray(data.assign_to) && data.assign_to.length > 0 && (
          <div className="flex gap-1 shrink-0">
            {data.assign_to.map((user) => (
              <Image
                key={user.id}
                src={user.avatar_url}
                alt={user.user_name}
                width={28}
                height={28}
                className="size-7 rounded-full border object-cover shrink-0"
              />
            ))}
          </div>
        )}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Task actions"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center justify-center bg-Secondary border border-white/5 rounded-[8px] size-8 shrink-0 cursor-pointer hover:bg-primary-light transition-colors"
          >
            <Ellipsis className="size-4" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          onClick={(e) => e.stopPropagation()}
          className="bg-Secondary border border-white/10 space-y-1"
        >
          <DropdownMenuItem onClick={() => openSheet("task", data)} className="cursor-pointer gap-2">
            <SquarePen className="size-4 shrink-0" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              handleDelete({ data: data, table: "tasks", query })
            }
            className="cursor-pointer gap-2"
          >
            <Trash className="size-4 shrink-0" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};