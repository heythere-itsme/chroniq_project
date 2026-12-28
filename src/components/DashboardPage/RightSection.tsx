"use client";

import { CalendarDays, ChevronDown, ChevronUp } from "lucide-react";
import React, { useState } from "react";
import DailyHeader from "../Sidebar/DailyHeader";
import SideNotifi from "../Sidebar/SideNotifi";
import SidebarCalendar from "../Sidebar/SidebarCalendar";
import TimerRow from "../Sidebar/TimerRow";

const RightSection = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop (>=xl): top-anchored, independently scrollable right rail */}
      <aside
        aria-label="Daily overview panel"
        className="hidden xl:flex flex-col gap-4 w-[320px] shrink-0 h-dvh min-h-0 overflow-y-auto border-l border-white/10 bg-primary-dark/70 px-4 py-5 pb-24"
      >
        <DailyHeader />
        <SidebarCalendar />
        <TimerRow />
        <SideNotifi />
      </aside>

      {/* Tablet & Mobile (<xl): collapsible utility stack below main content */}
      <div className="xl:hidden w-full border-t border-white/10 bg-primary-dark/80 px-3 sm:px-5 pt-3 pb-20">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="w-full flex items-center justify-between gap-2 rounded-[10px] border border-white/10 bg-Secondary px-3.5 py-2.5 text-xs font-semibold text-text-primary hover:bg-primary-light transition-colors duration-150 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="size-4 text-Selected shrink-0" />
            <span>Today, Calendar &amp; Focus Timer</span>
          </span>
          {mobileOpen ? (
            <ChevronUp className="size-4 text-text-secondary shrink-0" />
          ) : (
            <ChevronDown className="size-4 text-text-secondary shrink-0" />
          )}
        </button>

        {mobileOpen && (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4 min-w-0">
              <DailyHeader />
              <SidebarCalendar />
            </div>
            <div className="space-y-4 min-w-0">
              <TimerRow />
              <SideNotifi />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default RightSection;
