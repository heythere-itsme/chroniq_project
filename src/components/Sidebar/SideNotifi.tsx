"use client";

import { useNotifications } from "@/lib/utils/useNotifications";
import { BellRing, CheckCheck } from "lucide-react";
import Link from "next/link";
import React from "react";
import { Skeleton } from "../ui/skeleton";

const SideNotifi = () => {
  const { items, unreadCount, isLoading } = useNotifications();
  const topItems = items.slice(0, 3);

  return (
    <section
      aria-label="Notifications"
      className="rounded-[12px] border border-white/10 bg-Secondary p-3.5 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <BellRing className="size-3.5 text-Selected shrink-0" />
          <h4 className="text-sm font-semibold text-text-primary truncate">
            Notifications
          </h4>
          {unreadCount > 0 && (
            <span className="rounded-full bg-Selected/15 border border-Selected/30 px-1.5 py-0.5 text-[10px] font-semibold text-Selected tabular-nums leading-none shrink-0">
              {unreadCount}
            </span>
          )}
        </div>
        <Link
          href="/u/notification"
          className="text-[11px] font-medium text-text-secondary hover:text-Selected transition-colors duration-150 shrink-0"
        >
          View all
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-2 pt-0.5" aria-hidden="true">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton height={11} width="80%" />
              <Skeleton height={9} width="52%" />
            </div>
          ))}
        </div>
      ) : topItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1 py-4 text-center">
          <CheckCheck className="size-5 text-text-secondary/60" aria-hidden="true" />
          <p className="text-xs font-medium text-text-primary/85">All caught up</p>
          <p className="text-[11px] text-text-secondary/80">
            Updates and reminders appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06] -mx-1">
          {topItems.map((item) => (
            <Link
              key={item.id}
              href="/u/notification"
              className="block rounded-[6px] px-2 py-2 hover:bg-primary-light transition-colors duration-150"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                {!item.read && (
                  <span
                    className="size-1.5 shrink-0 bg-Selected"
                    aria-hidden="true"
                  />
                )}
                <p className="text-xs font-medium text-text-primary truncate">
                  {item.title}
                </p>
              </div>
              <p className="text-[11px] text-text-secondary truncate mt-0.5">
                {item.subtitle}
              </p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};

export default SideNotifi;
