"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useData } from "@/lib/(fetchings)/fetchClient";
import { handleUsedSeconds } from "@/lib/utils/TasknMeet";
import { useTimerStore } from "@/lib/utils/timerStore";
import {
  ChevronDown,
  Clock,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import React from "react";
import { formatSeconds, timeToSeconds } from "../Timer/Segment";

type TimerDbRow = {
  id: string;
  name: string;
  total: string;
  used: string;
};

const TimerRow = () => {
  const { timers, currentTimer, setTimer, setCurrentTimer, resetCurrentTimer } =
    useTimerStore();
  const { data: savedTimers = [] } = useData({ table: "timer", date: "total" });
  const timerRows = savedTimers as TimerDbRow[];

  const timer = timers[currentTimer] ?? timers.default;
  const hasActiveTimer = Boolean(
    timer && currentTimer !== "default" && timer.id && timer.id !== "1234"
  );

  const rawUsedTime =
    timer.startTime && timer.isRunning
      ? timer.used + Math.floor((Date.now() - timer.startTime) / 1000)
      : timer.used;

  const usedTime = Math.min(rawUsedTime, timer.total);
  const progressPct =
    timer.total > 0 ? Math.min(100, Math.round((usedTime / timer.total) * 100)) : 0;

  const handleToggleRun = async () => {
    if (!hasActiveTimer || !timer.id) return;
    if (timer.isRunning) {
      await handleUsedSeconds({ totalUsed: usedTime, id: timer.id });
    }
    setTimer();
  };

  const handleReset = async () => {
    if (!hasActiveTimer || !timer.id) return;
    resetCurrentTimer();
    await handleUsedSeconds({ totalUsed: 0, id: timer.id });
  };

  const handleSelectTimer = async (row: TimerDbRow) => {
    if (hasActiveTimer && timer.id && timer.isRunning) {
      await handleUsedSeconds({ totalUsed: usedTime, id: timer.id });
      setTimer();
    }
    setCurrentTimer(
      row.name,
      timeToSeconds(row.total),
      timeToSeconds(row.used),
      row.id
    );
  };

  return (
    <section
      aria-label="Focus timer"
      className="relative overflow-hidden rounded-[12px] border border-white/10 bg-Secondary p-3.5 space-y-3"
    >
      {/* Label row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Clock className="size-3.5 text-Selected shrink-0" />
          <h4 className="text-sm font-semibold text-text-primary truncate">
            Focus Timer
          </h4>
        </div>
        <Link
          href="/u/pomodoro"
          className="text-[11px] font-medium text-text-secondary hover:text-Selected transition-colors duration-150 shrink-0"
        >
          Manage
        </Link>
      </div>

      {/* Picker + Controls */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={handleToggleRun}
          disabled={!hasActiveTimer}
          aria-label={timer.isRunning ? "Pause timer" : "Start timer"}
          title={
            hasActiveTimer
              ? timer.isRunning
                ? "Pause timer"
                : "Start timer"
              : "Select a timer first"
          }
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-primary-light text-text-primary hover:border-Selected/50 hover:text-Selected focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {timer.isRunning ? (
            <Pause className="size-3.5 shrink-0" />
          ) : (
            <Play className="size-3.5 shrink-0 ml-0.5" />
          )}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Select focus timer"
              className="flex-1 min-w-0 h-8 inline-flex items-center justify-between gap-1.5 rounded-[7px] border border-white/10 bg-primary-dark/60 px-2.5 text-xs font-medium text-text-primary hover:border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 cursor-pointer"
            >
              <span
                className={
                  hasActiveTimer ? "truncate" : "truncate text-text-secondary"
                }
              >
                {hasActiveTimer ? timer.name : "Select timer…"}
              </span>
              <ChevronDown className="size-3.5 text-text-secondary shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-56 bg-Secondary border border-white/10"
          >
            {timerRows.length === 0 ? (
              <div className="px-2.5 py-2 space-y-1.5">
                <p className="text-xs text-text-secondary">No saved timers yet.</p>
                <Link
                  href="/u/pomodoro"
                  className="inline-flex text-xs font-medium text-Selected hover:underline"
                >
                  Create one in Timer
                </Link>
              </div>
            ) : (
              timerRows.map((row) => (
                <DropdownMenuItem
                  key={row.id}
                  onClick={() => handleSelectTimer(row)}
                  className="flex items-center justify-between gap-2 text-xs cursor-pointer"
                >
                  <span className="truncate font-medium">{row.name}</span>
                  <span className="font-mono text-[10px] text-text-secondary tabular-nums shrink-0">
                    {row.total}
                  </span>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          type="button"
          onClick={handleReset}
          disabled={!hasActiveTimer || usedTime === 0}
          aria-label="Reset timer"
          title="Reset timer"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-[7px] text-text-secondary hover:bg-primary-light hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <RotateCcw className="size-3.5 shrink-0" />
        </button>
      </div>

      {/* Tabular time readout */}
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-text-secondary leading-none">
        <span>
          <span className="text-text-primary font-medium">
            {formatSeconds(usedTime)}
          </span>{" "}
          / {formatSeconds(timer.total)}
        </span>
        <span>{progressPct}%</span>
      </div>

      {/* Thin progress track */}
      <div
        className="absolute inset-x-0 bottom-0 h-[3px] bg-white/[0.05]"
        aria-hidden="true"
      >
        <div
          className="h-full bg-Selected transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </section>
  );
};

export default TimerRow;
