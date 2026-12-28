"use client";
import Segment, { timeToSeconds } from "@/components/Timer/Segment";
import TimerPopOver from "@/components/Timer/TimerPopOver";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useData } from "@/lib/(fetchings)/fetchClient";
import { InlineErrorState, LoadingRegion } from "@/components/ui/async-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import React, { useEffect, useState } from "react";


const DayPlan = () => {

  const [totalHours, setTotalHours] = useState("0");
  const {
    data: timerData = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useData({ table: "timer", date: "total" });

  useEffect(() => {
    const fetchData = async () => {
      const data = timerData

      const totalSeconds = data.reduce(
        (acc, timer) => acc + timeToSeconds(timer.total),
        0
      );
      setTotalHours((totalSeconds / 3600).toFixed(1));
    };

    fetchData();
  }, [timerData]);

  return (
    <div className="min-w-0 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 pb-2 justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">Time Blocking</h3>
          <h4>{`${totalHours}`}Hrs</h4>
        </div>

        <Popover>
          <PopoverTrigger>
            <div className="bg-[hsl(120,40%,50%)] hover:bg-[hsl(120,30%,40%)] w-fit rounded-[4px] px-1 cursor-pointer">
              <Plus />
            </div>
          </PopoverTrigger>
          <PopoverContent>
            <TimerPopOver />
          </PopoverContent>
        </Popover>
      </div>

      {/* Content */}
      <div>
        {isLoading ? (
          <LoadingRegion label="Loading timers..." className="flex flex-col lg:flex-row gap-6 lg:gap-12 items-start">
            <Skeleton width={260} height={310} rounded="card" />
            <div className="w-full max-w-lg space-y-2.5">
              <Skeleton height={44} width="100%" rounded="card" />
              <Skeleton height={44} width="100%" rounded="card" />
              <Skeleton height={44} width="100%" rounded="card" />
            </div>
          </LoadingRegion>
        ) : isError ? (
          <InlineErrorState
            title="Unable to load timers"
            message={error instanceof Error ? error.message : undefined}
            onRetry={() => refetch()}
          />
        ) : (
          <div className="animate-fade-in-fast">
            <Segment TimerData={timerData} />
          </div>
        )}
      </div>
    </div>
  );
};

export default DayPlan;