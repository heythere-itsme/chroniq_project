
"use client";

import type { taskType } from "@/index";
import { GanttTimeline } from "@/components/task/GanttTimeline";
import React from "react";

type TimelineProps = {
  tasks: taskType[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
};

const Timeline = ({ tasks, isLoading, isError, onRetry }: TimelineProps) => {
  return (
    <GanttTimeline
      tasks={tasks}
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
    />
  );
};

export default Timeline;