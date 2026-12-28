"use client";
import { meetingType, noteType, taskType } from "@/index";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { textAnimation } from "@/lib/utils/gsapAnimation";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { RotateCw, Trash } from "lucide-react";
import { useRef } from "react";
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
  const textRef = useRef(null);
  const iconRef = useRef(null);
  const { handleEnter, handleLeave } = textAnimation(textRef, iconRef);

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-2 py-1 rounded-[4px] w-fit cursor-pointer",
        className
      )}
      onClick={onClick}
      onMouseOver={handleEnter}
      onMouseLeave={handleLeave}
    >
      <h5 className="!text-black font-semibold" ref={textRef}>
        {text}
      </h5>
      <Icon ref={iconRef} color="#000000" size={20} />
    </div>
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
