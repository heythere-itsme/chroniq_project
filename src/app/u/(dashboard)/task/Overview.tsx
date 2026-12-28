"use client";
import { TaskRowOverview } from "@/components/task/taskrowOver";
import { TaskOverviewSkeleton } from "@/components/task/TaskSkeletons";
import { InlineErrorState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { SpotIllustration } from "@/components/ui/SpotIllustration";
import type { taskType } from "@/index";
import { useSheetStore } from "@/lib/utils/SheetContext";
import { Plus } from "lucide-react";

type OverviewProps = {
  tasks: taskType[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
};

const Overview = ({
  tasks,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
}: OverviewProps) => {
  const { openSheet } = useSheetStore();
  const today = new Date().toISOString().split("T")[0];

  const visibleTasks = tasks.filter(
    (task) =>
      !task.is_completed &&
      Boolean(task.start_date) &&
      String(task.start_date) <= today &&
      !task.is_deleted
  );

  return (
    <div className="pt-3 min-w-0 space-y-4">
      <h3 className="font-semibold">All you got today</h3>

      {isLoading ? (
        <TaskOverviewSkeleton count={4} />
      ) : isError ? (
        <InlineErrorState
          title="Unable to load overview tasks"
          message={errorMessage}
          onRetry={onRetry}
        />
      ) : visibleTasks.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-white/15 bg-Secondary/60 px-6 py-12 text-center space-y-2.5 animate-fade-in-fast">
          <SpotIllustration variant="empty-tasks" size={96} className="mx-auto" />
          <h4 className="font-semibold">Nothing due today</h4>
          <p className="text-sm text-text-secondary">
            Create a task or check List and Timeline for upcoming work.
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
        <div className="space-y-2.5 overflow-y-auto max-h-[700px] animate-fade-in-fast">
          {visibleTasks.map((task) => (
            <div key={task.id} className="w-full min-w-0">
              <TaskRowOverview data={task} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Overview;
