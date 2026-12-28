"use client";
import {
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  PlusSquare,
} from "lucide-react";
import React, { useState } from "react";
import Upcoming from "./Upcoming";
import { useData } from "@/lib/(fetchings)/fetchClient";
import { ButtonComponent } from "@/components/DashboardPage/dashHandle-button";
import { TabDash } from "@/components/DashboardPage/dash-tabs";
import Attended from "./Attended";
import Overview from "./Overview";
import { useSheetStore } from "@/lib/utils/SheetContext";
import SheetContainer from "@/components/task/SheetContainer";

const MeetingTab = () => {
  const { data: meetings = [] } = useData({
    table: "meetings",
    date: "date_time",
  });
  const { openSheet } = useSheetStore();

  const [currentTab, setCurrentTab] = useState<
    "Upcoming" | "Attended" | "Overview"
  >("Overview");

  const TabData = [
    { name: "Overview", icon: <ClipboardList size={20} /> },
    { name: "Upcoming", icon: <CalendarClock size={20} /> },
    { name: "Attended", icon: <CalendarCheck size={20} /> },
  ];

  const renderTab = () => {
    switch (currentTab) {
      case "Upcoming":
        return <Upcoming meet={meetings} />;
      case "Attended":
        return <Attended meet={meetings} />;
      case "Overview":
        return <Overview meet={meetings} />;
    }
  };

  return (
    <div className="min-w-0 w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 pr-2 sm:pr-4">
        <div role="tablist" aria-label="Meeting views" className="flex items-center gap-2 overflow-x-auto pb-2 min-w-0 max-w-full">
          {TabData.map(({ name, icon }) => (
            <TabDash
              key={name}
              name={name}
              isActive={currentTab === name}
              Click={() =>
                setCurrentTab(name as "Overview" | "Attended" | "Upcoming")
              }
              compo={icon}
            />
          ))}
        </div>
        <div className="flex shrink-0">
          <ButtonComponent
            name="New"
            type="add"
            compo={
              <PlusSquare
                strokeWidth={2}
                size={20}
                enableBackground={"#FFFFFF"}
              />
            }
            onClick={() => {
              openSheet("meeting");
            }}
          />
        </div>
      </div>
      <div className="px-0 sm:px-2 min-w-0">{renderTab()}</div>
      <SheetContainer />
    </div>
  );
};

export default MeetingTab;
