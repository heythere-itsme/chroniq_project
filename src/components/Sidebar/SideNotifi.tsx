"use client";

import { useNotifications } from "@/lib/utils/useNotifications";
import { BellRing } from "lucide-react";
import Link from "next/link";
import React from "react";
import { Skeleton } from "../ui/skeleton";

const SideNotifi = () => {
  const { items, unreadCount, isLoading } = useNotifications();
  const topItems = items.slice(0, 3);

  return (
    <div className="bg-primary-light border border-white/10 mx-2 rounded-[10px] mb-3 p-3 flex flex-col gap-2.5 min-h-[168px]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <BellRing className="size-3.5 text-Selected shrink-0" />
          <h4 className="text-sm font-semibold truncate">Notifications</h4>
          {unreadCount > 0 && (
            <span className="rounded-full bg-Selected/15 border border-Selected/30 px-1.5 py-0.5 text-[10px] font-semibold text-Selected tabular-nums leading-none shrink-0">
              {unreadCount}
            </span>
          )}
        </div>
        <Link
          href="/u/notification"
          className="text-[11px] font-medium text-text-secondary hover:text-Selected transition-colors shrink-0"
        >
          View all
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-2 pt-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-1">
              <Skeleton height={11} width="82%" />
              <Skeleton height={9} width="54%" />
            </div>
          ))}
        </div>
      ) : topItems.length === 0 ? (
        <p className="text-xs text-text-secondary py-6 text-center">
          All caught up for now.
        </p>
      ) : (
        <div className="space-y-1.5">
          {topItems.map((item) => (
            <Link
              key={item.id}
              href="/u/notification"
              className="block rounded-[7px] border border-white/[0.06] bg-Secondary/75 hover:bg-Secondary px-2.5 py-2 transition-colors"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                {!item.read && (
                  <span className="size-1.5 shrink-0 bg-Selected" aria-hidden="true" />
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
    </div>
  );
};

export default SideNotifi;
