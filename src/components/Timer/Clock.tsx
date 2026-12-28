"use client";
import { Play, Pause } from "lucide-react";
import { useTimerStore } from "@/lib/utils/timerStore";
import { formatSeconds } from "./Segment";
import { handleUsedSeconds } from "@/lib/utils/TasknMeet";

const Clock = () => {
  const stroke = 10;
  const radius = 90;
  const circumference = 2 * Math.PI * (radius - stroke / 2);

  const { timers, currentTimer, setTimer } = useTimerStore();
  const timer = timers[currentTimer || "default"];
  const { name: timerName, isRunning = false, used = 0, total = 0, startTime = 0 } = timer ?? {};

  const elapsed = isRunning && startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
  const totalUsed = Math.min(used + elapsed, total);
  const offset = circumference - ((totalUsed / total) * circumference || 0);

  const handleStart = async () => {
    if (!timerName || !timer?.id) return;
    if (isRunning) await handleUsedSeconds({ totalUsed, id: timer.id });

    setTimer();
  };

  return (
    <div className="bg-Secondary border border-white/10 w-full max-w-[260px] rounded-[12px] p-4 flex flex-col items-center gap-4">
      <h4 className="font-semibold text-center truncate w-full">{timerName || "Select"}</h4>

      <div className="relative size-[200px] shrink-0">
        <svg width="200" height="200" viewBox="0 0 200 200" className="block">
          <circle
            cx="100" cy="100" r={radius - stroke / 2}
            stroke="hsl(0, 0%, 20%)" strokeWidth={stroke} fill="none"
          />
          <circle
            cx="100" cy="100" r={radius - stroke / 2}
            stroke="hsl(138, 61%, 42%)" strokeWidth={stroke} fill="none"
            strokeDasharray={circumference} strokeDashoffset={offset}
            strokeLinecap="round" transform="rotate(-90 100 100)"
            style={{ transition: "stroke-dashoffset 0.5s linear" }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 font-mono pointer-events-none">
          <span className="text-base font-semibold tabular-nums leading-none">
            {formatSeconds(totalUsed)}
          </span>
          <span className="h-px w-16 bg-white/40" aria-hidden="true" />
          <span className="text-sm text-text-secondary tabular-nums leading-none">
            {formatSeconds(total)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleStart}
        aria-label={isRunning ? "Pause timer" : "Start timer"}
        className="inline-flex items-center justify-center size-10 rounded-full bg-primary-light hover:bg-Selected hover:text-black transition-colors cursor-pointer"
      >
        {isRunning ? <Pause className="size-5" /> : <Play className="size-5" />}
      </button>
    </div>
  );
};

export default Clock;
