"use client";

import type { taskType } from "@/index";
import { TaskBoard } from "@/components/task/TaskBoard";
import React from "react";

type BoardProps = {
  tasks: taskType[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
};

const Board = ({ tasks, isLoading, isError, onRetry }: BoardProps) => {
  return (
    <TaskBoard
      tasks={tasks}
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
    />
  );
};

export default Board;
