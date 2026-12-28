import { TaskRowOverview } from "@/components/task/taskrowOver";
import type { taskType } from "@/index";

const Overview = ({ tasks }: { tasks: taskType[] }) => {
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="pt-3 min-w-0">
      <h3 className="font-semibold">All you got today</h3>
      <div className="space-y-2.5 overflow-y-auto max-h-[700px] pt-4 relative">
        {tasks
          .filter(
            (task) =>
              !task.is_completed &&
              Boolean(task.start_date) &&
              String(task.start_date) <= today &&
              !task.is_deleted
          )
          .map((task) => (
            <div key={task.id} className="w-full min-w-0">
              <TaskRowOverview data={task} />
            </div>
          ))}
      </div>
    </div>
  );
};

export default Overview;
