"use client";
import { TaskRowComp } from "@/components/task/taskrowOver";
import { TaskCompletedSkeleton } from "@/components/task/TaskSkeletons";
import { InlineErrorState } from "@/components/ui/async-state";
import { SpotIllustration } from "@/components/ui/SpotIllustration";
import type { taskType } from "@/index";

type CompletedProps = {
  tasks: taskType[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
};

const Completed = ({
  tasks,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
}: CompletedProps) => {
  const visibleTasks = tasks.filter((task) => task.is_completed && !task.is_deleted);

  return (
    <div className="pt-3 min-w-0 space-y-4">
      <h3 className="font-semibold">Tasks Accomplished</h3>

      {isLoading ? (
        <TaskCompletedSkeleton count={5} />
      ) : isError ? (
        <InlineErrorState
          title="Unable to load completed tasks"
          message={errorMessage}
          onRetry={onRetry}
        />
      ) : visibleTasks.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-white/15 bg-Secondary/60 px-6 py-12 text-center space-y-2 animate-fade-in-fast">
          <SpotIllustration variant="empty-completed" size={96} className="mx-auto" />
          <h4 className="font-semibold">No completed tasks yet</h4>
          <p className="text-sm text-text-secondary">
            Check off tasks from Overview, List, or Board to see them here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 overflow-x-auto overflow-y-auto max-h-[700px] animate-fade-in-fast">
          {visibleTasks.map((task) => (
            <div key={task.id} className="w-full min-w-0">
              <TaskRowComp data={task} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Completed;
