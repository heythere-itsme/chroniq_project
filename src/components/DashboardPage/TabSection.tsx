"use client";
import Completed from "@/app/u/(dashboard)/task/Completed";
import Overview from "@/app/u/(dashboard)/task/Overview";
import List from "@/app/u/(dashboard)/task/List";
import dynamic from "next/dynamic";
import React, { useState } from "react";
import { TabDash } from "./dash-tabs";
import { useData } from "@/lib/(fetchings)/fetchClient";
import {
  ChartNoAxesGantt,
  CheckCheck,
  Kanban,
  LayoutDashboard,
  ListChecks,
  PlusSquare,
} from "lucide-react";
import { ButtonComponent } from "./dashHandle-button";
import { useSheetStore } from "@/lib/utils/SheetContext";
import { SyncIndicator } from "../ui/async-state";
import {
  GanttTimelineSkeletonFrame,
  TaskBoardColumnsSkeleton,
} from "../task/TaskSkeletons";
import { emitMascot } from "@/lib/utils/mascotStore";

const Board = dynamic(() => import("@/app/u/(dashboard)/task/Board"), {
  loading: () => (
    <div className="pt-3 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold leading-none">Task Board</h3>
      </div>
      <TaskBoardColumnsSkeleton />
    </div>
  ),
});

const Timeline = dynamic(() => import("@/app/u/(dashboard)/task/Timeline"), {
  loading: () => (
    <div className="pt-3 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold leading-none">Timeline</h3>
      </div>
      <GanttTimelineSkeletonFrame rows={6} />
    </div>
  ),
});

type TaskTab = "Overview" | "List" | "Board" | "Timeline" | "Completed";

const TabSection = () => {
  const TabData: Array<{ name: TaskTab; icon: React.JSX.Element }> = [
    { name: "Overview", icon: <LayoutDashboard size={16} /> },
    { name: "List", icon: <ListChecks size={16} /> },
    { name: "Board", icon: <Kanban size={16} /> },
    { name: "Timeline", icon: <ChartNoAxesGantt size={16} /> },
    { name: "Completed", icon: <CheckCheck size={16} /> },
  ];

  const {
    data: tasks = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useData({ table: "tasks", date: "end_date" });

  const { openSheet } = useSheetStore();
  const [currentTab, setCurrentTab] = useState<TaskTab>("Overview");

  const errorMessage = error instanceof Error ? error.message : undefined;
  const hasLoadedOnce = !isLoading;

  const renderTab = () => {
    const sharedProps = {
      tasks,
      isLoading,
      isError,
      errorMessage,
      onRetry: () => refetch(),
    };

    switch (currentTab) {
      case "Overview":
        return <Overview {...sharedProps} />;
      case "List":
        return <List {...sharedProps} />;
      case "Board":
        return <Board {...sharedProps} />;
      case "Timeline":
        return <Timeline {...sharedProps} />;
      case "Completed":
        return <Completed {...sharedProps} />;
    }
  };

  const handleTabClick = (name: TaskTab) => {
    setCurrentTab(name);
    if (!isLoading && !isError) {
      const activeTasks = tasks.filter((t) => !t.is_deleted);
      if (name === "Timeline") {
        const scheduledCount = activeTasks.filter((t) => t.start_date && t.end_date).length;
        if (scheduledCount <= 1) {
          emitMascot("nav:timeline");
        }
      } else if (name === "Board" && activeTasks.length === 0) {
        emitMascot("nav:board");
      }
    }
  };

  return (
    <div className="min-w-0 w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 pr-2 sm:pr-4">
        <div
          role="tablist"
          aria-label="Task views"
          className="flex items-center gap-2 overflow-x-auto pb-2 min-w-0 max-w-full"
        >
          {TabData.map(({ name, icon }) => (
            <TabDash
              key={name}
              name={name}
              isActive={currentTab === name}
              Click={() => handleTabClick(name)}
              compo={icon}
            />
          ))}
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <SyncIndicator isSyncing={hasLoadedOnce && isFetching} />
          <ButtonComponent
            name="New"
            type="add"
            compo={<PlusSquare strokeWidth={2} size={18} />}
            onClick={() => {
              openSheet("task");
            }}
          />
        </div>
      </div>
      <div className="px-0 sm:px-2 min-w-0">{renderTab()}</div>
    </div>
  );
};

export default TabSection;
