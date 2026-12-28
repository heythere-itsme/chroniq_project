"use client";
import { meetingType, noteType, taskType } from "@/index";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { RotateCw, Trash } from "lucide-react";
import { toast } from "sonner";

type TrashItem = taskType | meetingType | noteType;
type ActionType = "Restore" | "Delete";

const getItemTitle = (item: TrashItem) =>
  "task_title" in item ? item.task_title : item.title;

const getItemTable = (item: TrashItem) => {
  if ("text_data" in item) return "notes";
  if ("title" in item) return "meetings";
  return "tasks";
};

const Config: Record<ActionType, { text: string; className: string; Icon: typeof Trash }> = {
  Restore: {
    text: "Restore All",
    className: "bg-Selected",
    Icon: RotateCw,
  },
  Delete: {
    text: "Delete All",
    className: "bg-alert-accent",
    Icon: Trash,
  },
};

const TrashButton = ({
  type,
  onClick,
}: {
  type: ActionType;
  onClick: () => void;
}) => {
  const { text, Icon, className } = Config[type];

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-2 px-3 py-2 rounded-[8px] cursor-pointer transition hover:brightness-110 whitespace-nowrap",
        className
      )}
    >
      <span className="!text-black text-sm font-semibold leading-normal">
        {text}
      </span>
      <Icon className="size-4 shrink-0" color="#000000" />
    </button>
  );
};

const invalidateTrashTables = async (queryClient: QueryClient) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["tasks"] }),
    queryClient.invalidateQueries({ queryKey: ["meetings"] }),
    queryClient.invalidateQueries({ queryKey: ["notes"] }),
  ]);
};

const handleRestore = async ({
  filtered,
  queryClient,
}: {
  filtered: TrashItem[];
  queryClient: QueryClient;
}) => {
  if (!filtered?.length) return toast.warning("Nothing to restore.");
  const supabase = createClient();
  const results = await Promise.allSettled(
    filtered.map(async (res) => {
      const table = getItemTable(res);
      const { error } = await supabase
        .from(table)
        .update({ is_deleted: false })
        .eq("id", res.id);

      if (error) {
        throw new Error(`Error restoring ${getItemTitle(res)}: ${error.message}`);
      }
    })
  );

  const failed = results.filter((r) => r.status === "rejected");

  if (failed.length > 0) {
    failed.forEach((r) => console.error((r as PromiseRejectedResult).reason));
    toast.error("Some items failed to restore.");
  } else {
    toast.success("All items restored successfully!");
  }
  await invalidateTrashTables(queryClient);
};

const handleAllDel = async ({
  filtered,
  queryClient,
}: {
  filtered: TrashItem[];
  queryClient: QueryClient;
}) => {
  if (!filtered?.length) return toast.warning("Nothing to Delete.");
  const supabase = createClient();
  const results = await Promise.allSettled(
    filtered.map(async (del) => {
      const table = getItemTable(del);
      const { error } = await supabase.from(table).delete().eq("id", del.id);

      if (error) {
        throw new Error(`Error deleting ${getItemTitle(del)}: ${error.message}`);
      }
    })
  );

  const failed = results.filter((r) => r.status === "rejected");

  if (failed.length > 0) {
    failed.forEach((r) => console.error((r as PromiseRejectedResult).reason));
    toast.error("Some items failed to delete.");
  } else {
    toast.success("All items deleted successfully!");
  }
  await invalidateTrashTables(queryClient);
};

const ButtonSection = ({
  data
}: {
  data: { filtered: TrashItem[] };
}) => {
  const queryClient = useQueryClient();
  return (
    <div className="flex items-center gap-5">
      <TrashButton type="Delete" onClick={() => handleAllDel({ ...data, queryClient })} />
      <TrashButton type="Restore" onClick={() => handleRestore({ ...data, queryClient })} />
    </div>
  );
};

export default ButtonSection;
