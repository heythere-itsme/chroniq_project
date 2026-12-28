import { create } from "zustand";
import type { SubTask } from "@/index";

type SubTaskState = {
  subTasks: SubTask[];
  setSubTasks: (tasks: SubTask[]) => void;
  addSubTask: (task: SubTask) => void;
};

export const useSubTaskStore = create<SubTaskState>((set) => ({
  subTasks: [],
  setSubTasks: (tasks) => set({ subTasks: tasks }),
  addSubTask: (task) =>
    set((state) => ({ subTasks: [...state.subTasks, task] })),
}));
