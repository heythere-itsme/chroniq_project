"use client"
import { TaskRowComp } from "@/components/task/taskrowOver"
import type { taskType } from "@/index"

const Completed = ({ tasks }: { tasks: taskType[] }) => {

  return (
    <div className="pt-3 min-w-0">
      <h3 className="font-semibold">Tasks Accomplished</h3>
      <div className="space-y-2.5 overflow-x-auto overflow-y-auto max-h-[700px] pt-4">
        {tasks
          .filter(task => task.is_completed && !task.is_deleted)
          .map(task => (
            <div key={task.id} className="w-full min-w-0">
              <TaskRowComp data={task} />
            </div>
          ))}
      </div>
    </div>
  )
}

export default Completed
