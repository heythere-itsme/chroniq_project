
"use client";

import type { taskType } from "@/index";
import { GanttTimeline } from "@/components/task/GanttTimeline";
import React from "react";

type TimelineProps = {
  tasks: taskType[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
};

const Timeline = ({ tasks, isLoading, isError, errorMessage, onRetry }: TimelineProps) => {
  return (
    <GanttTimeline
      tasks={tasks}
      isLoading={isLoading}
      isError={isError}
      errorMessage={errorMessage}
      onRetry={onRetry}
    />
  );
};

export default Timeline;