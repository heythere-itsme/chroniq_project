import React from "react";
import Clock from "./Clock";
import { ClockDayRow } from "./ClockRow";

export const formatSeconds = (seconds: number = 0) => {
  const h = Math.floor(seconds / 3600)
    .toString()
    .padStart(2, "0");
  const m = Math.floor((seconds % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
};

export const timeToSeconds = (t: string) => {
  const [h = 0, m = 0, s = 0] = (t || "0:0:0").split(":").map(Number);
  return (h || 0) * 3600 + (m || 0) * 60 + (s || 0);
};

const Segment = ({
  TimerData,
}: {
  TimerData?: { name: string; total: string; used: string; id: string }[];
}) => {

  return (
    <div className="flex flex-col lg:flex-row gap-6 lg:gap-12 items-start min-w-0">
      <Clock />
      <div className="w-full min-w-0 max-w-lg space-y-2">
        {TimerData?.map(({ name, total, used, id }) => (
          <ClockDayRow key={id} name={name} total={total} used={used} id={id} />
        ))}
      </div>
    </div>
  );
};

export default Segment;
