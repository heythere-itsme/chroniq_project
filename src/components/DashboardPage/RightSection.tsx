import React from "react";
import SidebarCalendar from "../Sidebar/SidebarCalendar";
import TimerRow from "../Sidebar/TimerRow";
import SideNotifi from "../Sidebar/SideNotifi";

const RightSection = () => {
  return (
    <aside className="hidden xl:flex flex-col justify-between w-80 shrink-0 h-dvh border-l border-white/10 bg-primary-dark/60 px-2 py-3 overflow-y-auto gap-4">
      <h3 className="font-semibold px-2">
        {new Date().toLocaleString("en-GB", { month: "short", day: "2-digit" })}
        , {new Date().getFullYear()}
      </h3>
      <SidebarCalendar />
      <TimerRow />
      <SideNotifi />
    </aside>
  );
};

export default RightSection;
