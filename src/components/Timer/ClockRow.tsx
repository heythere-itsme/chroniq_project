"use client";
import { cn } from "@/lib/utils";
import { useTimerStore } from "@/lib/utils/timerStore";
import { CircleX, RefreshCcwDot, Shuffle } from "lucide-react";
import React from "react";
import { formatSeconds, timeToSeconds } from "./Segment";
import { handleTimerDelete, handleUsedSeconds } from "@/lib/utils/TasknMeet";
import { LiveElapsed } from "@/lib/utils/LiveTimer";
import { useQueryClient } from "@tanstack/react-query";

export const ClockDayRow = ({
  name,
  total,
  used,
  id
}: {
  name: string;
  total: string;
  used: string;
  id: string;
}) => {
  const query = useQueryClient()
  const { setCurrentTimer, timers, currentTimer, setTimer } = useTimerStore();

  const isActive = currentTimer === name;
  const isRunning = isActive && Boolean(timers[name]?.isRunning);
  const usedSeconds = LiveElapsed({ timers, currentTimer, name });

  const handleClick = () => {
    const currentData = timers[currentTimer];

    if (currentTimer && currentData?.id && currentTimer !== "default") {
      const totalUsed = LiveElapsed({
        timers,
        currentTimer,
        name: currentTimer,
      });

      handleUsedSeconds({ totalUsed, id: currentData.id });
    }

    if (timers[currentTimer]?.isRunning) setTimer();

    setCurrentTimer(name, timeToSeconds(total), timeToSeconds(used), id);
  };

  return (
    <div className="flex items-center gap-5">
      {isActive ? (
        <RefreshCcwDot
          className={cn(
            "h-7 w-7 shrink-0 text-Selected transition-colors duration-200",
            isRunning && "animate-spin [animation-duration:8s]"
          )}
        />
      ) : (
        <Shuffle className="h-7 w-7 shrink-0 cursor-pointer text-text-secondary hover:text-text-primary transition-colors duration-150" onClick={handleClick} />
      )}

      <div className="flex items-center bg-Secondary border border-white/10 w-full max-w-[420px] min-w-0 py-2 px-3 rounded-[10px] gap-4">
        <h4 className="font-semibold">{name}</h4>
        <div className="flex items-center gap-2 ml-auto text-[hsl(0,0%,50%)]">
          <span>{formatSeconds(usedSeconds) }</span>
          <span>/</span>
          <span>{total}</span>
        </div>
        <CircleX className="rotate-90 cursor-pointer" onClick={() => handleTimerDelete({id, query})} />
      </div>
    </div>
  );
};
