"use client";

import {
  BellRing,
  Calendar,
  ClipboardList,
  ClockFading,
  Home,
  Menu,
  MessageSquare,
  Phone,
  StickyNote,
  Trash,
} from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../ui/sheet";
import DashButton from "./dash-Button";
import LogoutBut from "./LogoutBut";

const mobileNavItems = [
  { name: "Home", path: "/u/home", icon: <Home size={20} /> },
  { name: "Task", path: "/u/task", icon: <ClipboardList size={20} /> },
  { name: "Meeting", path: "/u/meeting", icon: <Phone size={20} /> },
  { name: "Notes", path: "/u/notes", icon: <StickyNote size={20} /> },
  { name: "Timer", path: "/u/pomodoro", icon: <ClockFading size={20} /> },
  { name: "Calendar", path: "/u/calendar", icon: <Calendar size={20} /> },
  { name: "Notification", path: "/u/notification", icon: <BellRing size={20} /> },
  { name: "Friends", path: "/u/friends", icon: <MessageSquare size={20} /> },
  { name: "Trash", path: "/u/trash", icon: <Trash size={20} /> },
];

const MobileNav = ({ userSlot }: { userSlot?: React.ReactNode }) => {
  const [open, setOpen] = useState(false);

  return (
    <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-Secondary border-b border-white/10 px-3 py-2.5 shrink-0">
      <div className="flex items-center gap-2">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open navigation menu"
              className="rounded-[6px] p-1.5 hover:bg-primary-light transition-colors cursor-pointer"
            >
              <Menu className="size-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <SheetTitle className="flex items-center gap-2.5 px-1">
                <Image src="/chroniq.svg" width={36} height={36} alt="ChroniQ logo" />
                <span className="text-xl font-bold">ChroniQ</span>
              </SheetTitle>
              <nav aria-label="Main navigation" className="space-y-1">
                {mobileNavItems.map(({ name, path, icon }) => (
                  <div key={name} onClick={() => setOpen(false)}>
                    <DashButton name={name} path={path} icon={icon} />
                  </div>
                ))}
              </nav>
            </div>
            <div className="space-y-2.5 border-t border-white/10 pt-3">
              {userSlot}
              <LogoutBut />
            </div>
          </SheetContent>
        </Sheet>

        <Image src="/chroniq.svg" width={30} height={30} alt="ChroniQ logo" />
        <span className="text-lg font-bold tracking-tight">ChroniQ</span>
      </div>
    </header>
  );
};

export default MobileNav;
