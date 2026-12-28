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
import { InlineErrorState, LoadingRegion, SyncIndicator } from "@/components/ui/async-state";
import { Skeleton } from "@/components/ui/skeleton";

const MeetingTab = () => {
  const {
    data: meetings = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useData({
    table: "meetings",
    date: "date_time",
  });
  const { openSheet } = useSheetStore();

  const [currentTab, setCurrentTab] = useState<
    "Upcoming" | "Attended" | "Overview"
  >("Overview");

  const TabData = [
    { name: "Overview", icon: <ClipboardList size={16} /> },
    { name: "Upcoming", icon: <CalendarClock size={16} /> },
    { name: "Attended", icon: <CalendarCheck size={16} /> },
  ];

  const renderTab = () => {
    if (isLoading) {
      return (
        <LoadingRegion label="Loading meetings..." className="pt-4 space-y-2.5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="rounded-[8px] px-4 py-3 bg-Secondary border border-white/5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <Skeleton height={14} width={idx % 2 === 0 ? "45%" : "36%"} />
                <Skeleton width={130} height={13} />
              </div>
              <Skeleton height={12} width="55%" />
            </div>
          ))}
        </LoadingRegion>
      );
    }

    if (isError) {
      return (
        <div className="pt-4">
          <InlineErrorState
            title="Unable to load meetings"
            message={error instanceof Error ? error.message : undefined}
            onRetry={() => refetch()}
          />
        </div>
      );
    }

    switch (currentTab) {
      case "Upcoming":
        return <div className="animate-fade-in-fast"><Upcoming meet={meetings} /></div>;
      case "Attended":
        return <div className="animate-fade-in-fast"><Attended meet={meetings} /></div>;
      case "Overview":
        return <div className="animate-fade-in-fast"><Overview meet={meetings} /></div>;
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
        <div className="flex items-center gap-2.5 shrink-0">
          <SyncIndicator isSyncing={!isLoading && isFetching} />
          <ButtonComponent
            name="New"
            type="add"
            compo={
              <PlusSquare
                strokeWidth={2}
                size={18}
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
