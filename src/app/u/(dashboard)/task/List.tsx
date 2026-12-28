"use client";
import { TaskRowList } from "@/components/task/taskrowOver";
import { TaskListSkeleton } from "@/components/task/TaskSkeletons";
import { InlineErrorState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { SpotIllustration } from "@/components/ui/SpotIllustration";
import type { taskType } from "@/index";
import { useSheetStore } from "@/lib/utils/SheetContext";
import { Plus } from "lucide-react";

type ListProps = {
  tasks: taskType[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
};

const List = ({
  tasks,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
}: ListProps) => {
  const { openSheet } = useSheetStore();
  const visibleTasks = tasks.filter((task) => !task.is_completed && !task.is_deleted);

  return (
    <div className="pt-3 min-w-0 space-y-4">
      <h3 className="font-semibold">List View</h3>

      {isLoading ? (
        <TaskListSkeleton count={7} />
      ) : isError ? (
        <InlineErrorState
          title="Unable to load task list"
          message={errorMessage}
          onRetry={onRetry}
        />
      ) : visibleTasks.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-white/15 bg-Secondary/60 px-6 py-12 text-center space-y-2.5 animate-fade-in-fast">
          <SpotIllustration variant="empty-tasks" size={96} className="mx-auto" />
          <h4 className="font-semibold">No active tasks</h4>
          <p className="text-sm text-text-secondary">
            Add your first task to start organizing your schedule.
          </p>
          <Button
            type="button"
            onClick={() => openSheet("task")}
            className="bg-Selected text-black hover:bg-Selected/90 font-semibold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus className="size-4 shrink-0" stroke="#000" />
            Add Task
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5 overflow-x-auto overflow-y-auto max-h-[700px] animate-fade-in-fast">
          {visibleTasks.map((task) => (
            <div key={task.id} className="w-full min-w-0">
              <TaskRowList data={task} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default List;
