"use client";

import type { taskType } from "@/index";
import { TaskBoard } from "@/components/task/TaskBoard";
import React from "react";

type BoardProps = {
  tasks: taskType[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
};

const Board = ({ tasks, isLoading, isError, errorMessage, onRetry }: BoardProps) => {
  return (
    <TaskBoard
      tasks={tasks}
      isLoading={isLoading}
      isError={isError}
      errorMessage={errorMessage}
      onRetry={onRetry}
    />
  );
};

export default Board;
