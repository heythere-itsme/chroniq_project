import { meetingType, noteType, taskType } from "@/index";
import { SquareArrowOutUpRight } from "lucide-react";
import { format } from "date-fns";
import React from "react";
import { useSheetStore } from "@/lib/utils/SheetContext";
import { cn } from "@/lib/utils";

type TypeKey = "task" | "meeting" | "note";

const typeTagConfig: Record<TypeKey, { label: string; border: string }> = {
  task: {
    label: "Task",
    border: "border-Selected",
  },
  meeting: {
    label: "Meeting",
    border: "border-alert-accent",
  },
  note: {
    label: "Note",
    border: "border-orange-500",
  },
};

const getDataConfig = (data: taskType | meetingType | noteType) => ({
  task: {
    Title: "task_title" in data ? data.task_title : "",
    Description: "task_description" in data ? data.task_description : "",
    deleted_at: "deleted_at" in data ? data.deleted_at : null,
  },
  meeting: {
    Title: "title" in data ? data.title : "",
    Description: "description" in data ? data.description : "",
    deleted_at: "deleted_at" in data ? data.deleted_at : null,
  },
  note: {
    Title: "title" in data ? data.title : "",
    Description:
      "text_data" in data && typeof data.text_data === "string"
        ? data.text_data.slice(0, 20) + "..."
        : "",
    deleted_at: "deleted_at" in data ? data.deleted_at : null,
  },
});

interface ItemRowsProps {
  type: TypeKey;
  data: taskType | meetingType | noteType;
}

const Tag = ({ name }: { name: string }) => (
  <span className="inline-flex items-center justify-center whitespace-nowrap rounded-[4px] bg-Secondary border border-white/10 px-2 py-0.5 text-xs font-medium leading-normal">
    {name}
  </span>
);

const ItemRows = ({ type, data }: ItemRowsProps) => {
  const { Title, Description, deleted_at } = getDataConfig(data)[type];
  const { label, border } = typeTagConfig[type];
  const { openSheet } = useSheetStore();

  const formattedDate = deleted_at
    ? format(new Date(deleted_at), "dd MMM, yy HH:mm")
    : "—";

  return (
    <div
      className={cn(
        "flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 border-l-4 rounded-[8px] py-2 px-3 w-full bg-primary-light border-r border-t border-b border-r-white/5 border-t-white/5 border-b-white/5",
        border
      )}
    >
      <div className="min-w-[68px] shrink-0">
        <Tag name={label} />
      </div>
      <h4 className="font-medium min-w-0 flex-1 truncate">{Title}</h4>
      <h5 className="!text-text-secondary hidden sm:block min-w-0 flex-1 truncate">{Description}</h5>
      <h5 className="whitespace-nowrap text-xs text-text-secondary tabular-nums shrink-0">{formattedDate}</h5>
      <SquareArrowOutUpRight
        onClick={() => openSheet(type, data)}
        className="cursor-pointer size-4 shrink-0 text-text-secondary hover:text-text-primary transition-colors"
      />
    </div>
  );
};

export default ItemRows;
