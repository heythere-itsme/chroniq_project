"use client";
import Board from "@/app/u/(dashboard)/task/Board";
import Completed from "@/app/u/(dashboard)/task/Completed";
import Overview from "@/app/u/(dashboard)/task/Overview";
import Timeline from "@/app/u/(dashboard)/task/Timeline";
import React, { useState } from "react";
import { TabDash } from "./dash-tabs";
import List from "@/app/u/(dashboard)/task/List";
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
type TaskTab = "Overview" | "List" | "Board" | "Timeline" | "Completed";

const TabSection = () => {
  const TabData: Array<{ name: TaskTab; icon: React.JSX.Element }> = [
    { name: "Overview", icon: <LayoutDashboard size={20} /> },
    { name: "List", icon: <ListChecks size={20} /> },
    { name: "Board", icon: <Kanban size={20} /> },
    { name: "Timeline", icon: <ChartNoAxesGantt size={20} /> },
    { name: "Completed", icon: <CheckCheck size={20} /> },
  ];

  const {
    data: tasks = [],
    isLoading,
    isError,
    refetch,
  } = useData({ table: "tasks", date: "end_date" });

  const { openSheet } = useSheetStore();
  const [currentTab, setCurrentTab] = useState<TaskTab>("Overview");

  const renderTab = () => {
    switch (currentTab) {
      case "Overview":
        return <Overview tasks={tasks} />;
      case "List":
        return <List tasks={tasks} />;
      case "Board":
        return (
          <Board
            tasks={tasks}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
          />
        );
      case "Timeline":
        return (
          <Timeline
            tasks={tasks}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
          />
        );
      case "Completed":
        return <Completed tasks={tasks} />;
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
              Click={() => setCurrentTab(name)}
              compo={icon}
            />
          ))}
        </div>
        <div className="flex shrink-0">
          <ButtonComponent
            name="New"
            type="add"
            compo={<PlusSquare strokeWidth={2} size={20} enableBackground={'#FFFFFF'} />}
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
