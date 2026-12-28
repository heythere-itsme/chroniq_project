"use client";

import SheetContainer from "@/components/task/SheetContainer";
import {
  InlineErrorState,
  LoadingRegion,
  SyncIndicator,
} from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SpotIllustration } from "@/components/ui/SpotIllustration";
import { respondToRequest } from "@/lib/friends/function";
import { cn } from "@/lib/utils";
import { useSheetStore } from "@/lib/utils/SheetContext";
import {
  type NotificationCategory,
  type NotificationItem,
  useNotifications,
} from "@/lib/utils/useNotifications";
import { useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCheck,
  ClipboardList,
  MessageSquare,
  RefreshCw,
  UserPlus,
  X,
} from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";

type FilterTab = "all" | "unread" | "tasks" | "meetings" | "social";

const FILTER_TABS: Array<{ key: FilterTab; label: string }> = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "tasks", label: "Tasks" },
  { key: "meetings", label: "Meetings" },
  { key: "social", label: "Social" },
];

function getCategoryMeta(item: NotificationItem) {
  if (item.category === "task") {
    return item.severity === "overdue"
      ? {
          icon: AlertTriangle,
          iconClass: "text-alert-accent",
          badgeClass: "bg-alert-accent/15 border-alert-accent/30",
        }
      : {
          icon: ClipboardList,
          iconClass: "text-Selected",
          badgeClass: "bg-Selected/15 border-Selected/30",
        };
  }
  if (item.category === "meeting") {
    return {
      icon: CalendarClock,
      iconClass: "text-hold-accent",
      badgeClass: "bg-hold-accent/15 border-hold-accent/30",
    };
  }
  if (item.category === "request") {
    return {
      icon: UserPlus,
      iconClass: "text-sky-accent",
      badgeClass: "bg-sky-accent/15 border-sky-accent/30",
    };
  }
  return {
    icon: MessageSquare,
    iconClass: "text-lavender-accent",
    badgeClass: "bg-lavender-accent/15 border-lavender-accent/30",
  };
}

function matchesFilter(item: NotificationItem, filter: FilterTab): boolean {
  if (filter === "all") return true;
  if (filter === "unread") return !item.read;
  if (filter === "tasks") return item.category === "task";
  if (filter === "meetings") return item.category === "meeting";
  if (filter === "social") {
    const socialCats: NotificationCategory[] = ["request", "message"];
    return socialCats.includes(item.category);
  }
  return true;
}

const NotificationPage = () => {
  const { openSheet } = useSheetStore();
  const queryClient = useQueryClient();
  const {
    items,
    unreadCount,
    isLoading,
    isFetching,
    isError,
    errorMessage,
    markRead,
    markAllRead,
    refetchAll,
  } = useNotifications();

  const [filter, setFilter] = useState<FilterTab>("all");
  const [busyRequestIds, setBusyRequestIds] = useState<Record<string, boolean>>({});

  const visibleItems = useMemo(
    () => items.filter((item) => matchesFilter(item, filter)),
    [items, filter]
  );

  const handleRequestAction = async (
    item: NotificationItem,
    action: "accept" | "decline"
  ) => {
    const chatId = item.friend?.chat_id;
    if (!chatId) return;
    setBusyRequestIds((prev) => ({ ...prev, [chatId]: true }));
    const res = await respondToRequest({ chatId, action });
    setBusyRequestIds((prev) => {
      const next = { ...prev };
      delete next[chatId];
      return next;
    });
    if (res.ok) {
      markRead(item.id);
      queryClient.invalidateQueries({ queryKey: ["friend-requests"] });
      queryClient.invalidateQueries({ queryKey: ["friend-previews"] });
    }
  };

  const handleOpenItem = (item: NotificationItem) => {
    markRead(item.id);
    if (item.category === "task" && item.task) {
      openSheet("task", item.task);
    } else if (item.category === "meeting" && item.meeting) {
      openSheet("meeting", item.meeting);
    }
  };

  return (
    <div className="w-full min-w-0 px-3 sm:px-5 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <h2 className="font-semibold">Notifications</h2>
          {unreadCount > 0 && (
            <span className="inline-flex items-center rounded-full bg-Selected/15 border border-Selected/30 px-2 py-0.5 text-xs font-semibold text-Selected tabular-nums leading-none">
              {unreadCount} unread
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <SyncIndicator isSyncing={!isLoading && isFetching} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={refetchAll}
            disabled={isFetching}
            className="h-8 px-2.5 border-white/10 bg-Secondary hover:bg-primary-light text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <RefreshCw className={cn("size-3.5 shrink-0", isFetching && "animate-spin")} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="h-8 px-3 border-white/10 bg-Secondary hover:bg-primary-light text-xs cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-45"
          >
            <CheckCheck className="size-3.5 shrink-0" />
            <span>Mark all read</span>
          </Button>
        </div>
      </div>

      {/* Filter pills */}
      <div
        role="tablist"
        aria-label="Filter notifications"
        className="flex items-center gap-1.5 overflow-x-auto pb-3"
      >
        {FILTER_TABS.map((tab) => {
          const isActive = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setFilter(tab.key)}
              className={cn(
                "inline-flex items-center justify-center h-8 px-3 rounded-[8px] border text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer",
                isActive
                  ? "bg-Selected text-black border-Selected font-semibold"
                  : "bg-Secondary border-white/10 text-text-secondary hover:text-text-primary hover:bg-primary-light"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Body */}
      {isLoading ? (
        <LoadingRegion label="Loading notifications..." className="space-y-2.5 pt-1">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 rounded-[10px] border border-white/8 bg-Secondary p-4"
            >
              <Skeleton width={36} height={36} rounded="bar" />
              <div className="flex-1 min-w-0 space-y-2">
                <Skeleton height={14} width="48%" />
                <Skeleton height={12} width="32%" />
              </div>
              <Skeleton width={68} height={24} rounded="pill" />
            </div>
          ))}
        </LoadingRegion>
      ) : isError ? (
        <InlineErrorState
          title="Unable to load notifications"
          message={errorMessage}
          onRetry={refetchAll}
        />
      ) : visibleItems.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-white/15 bg-Secondary/60 px-6 py-14 text-center space-y-2.5 animate-fade-in-fast">
          <SpotIllustration variant="empty-tasks" size={96} className="mx-auto" />
          <h4 className="font-semibold">
            {filter === "unread" ? "No unread notifications" : "You're all caught up"}
          </h4>
          <p className="text-sm text-text-secondary max-w-md mx-auto">
            Overdue tasks, items due today, upcoming meetings within 48 hours, friend
            requests, and recent messages appear here automatically.
          </p>
          {filter !== "all" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFilter("all")}
              className="border-white/15 bg-Secondary hover:bg-primary-light cursor-pointer"
            >
              Show all
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2 pt-1 animate-fade-in-fast">
          {visibleItems.map((item) => {
            const meta = getCategoryMeta(item);
            const Icon = meta.icon;
            const timeAgo = (() => {
              try {
                return formatDistanceToNow(new Date(item.timestamp), {
                  addSuffix: true,
                });
              } catch {
                return "";
              }
            })();
            const chatId = item.friend?.chat_id;
            const isBusy = Boolean(chatId && busyRequestIds[chatId]);
            const isInteractiveSheet =
              (item.category === "task" && item.task) ||
              (item.category === "meeting" && item.meeting);

            return (
              <article
                key={item.id}
                className={cn(
                  "rounded-[10px] border px-3.5 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-colors duration-150",
                  item.read
                    ? "bg-Secondary/55 border-white/[0.06] opacity-80"
                    : "bg-Secondary border-white/10 hover:border-white/20"
                )}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={cn(
                      "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[8px] border",
                      meta.badgeClass
                    )}
                  >
                    <Icon className={cn("size-4 shrink-0", meta.iconClass)} />
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2 min-w-0">
                      {!item.read && (
                        <span
                          aria-label="Unread"
                          className="size-1.5 shrink-0 bg-Selected"
                        />
                      )}
                      {isInteractiveSheet ? (
                        <button
                          type="button"
                          onClick={() => handleOpenItem(item)}
                          className="text-sm font-semibold text-text-primary hover:text-Selected text-left truncate cursor-pointer transition-colors"
                        >
                          {item.title}
                        </button>
                      ) : (
                        <Link
                          href={item.href}
                          onClick={() => markRead(item.id)}
                          className="text-sm font-semibold text-text-primary hover:text-Selected truncate transition-colors"
                        >
                          {item.title}
                        </Link>
                      )}
                    </div>

                    <p className="text-xs text-text-secondary truncate">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  {timeAgo && (
                    <span className="text-[11px] text-text-secondary whitespace-nowrap tabular-nums">
                      {timeAgo}
                    </span>
                  )}

                  {item.category === "request" && chatId && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => handleRequestAction(item, "accept")}
                        className="h-7 px-2.5 bg-Selected hover:bg-Selected/90 !text-black text-xs font-semibold cursor-pointer"
                      >
                        Accept
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => handleRequestAction(item, "decline")}
                        aria-label="Decline request"
                        className="h-7 w-7 p-0 border-white/15 bg-transparent hover:bg-alert-accent/20 cursor-pointer"
                      >
                        <X className="size-3.5" />
                      </Button>
                    </div>
                  )}

                  {isInteractiveSheet && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenItem(item)}
                      className="h-7 px-2.5 border-white/10 bg-primary-light hover:bg-button-hover text-xs cursor-pointer"
                    >
                      Open
                    </Button>
                  )}

                  {item.category === "message" && (
                    <Link
                      href="/u/friends"
                      onClick={() => markRead(item.id)}
                      className="inline-flex items-center h-7 px-2.5 rounded-[6px] border border-white/10 bg-primary-light hover:bg-button-hover text-xs font-medium text-text-primary transition-colors"
                    >
                      Reply
                    </Link>
                  )}

                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => markRead(item.id)}
                      title="Mark as read"
                      aria-label="Mark as read"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-text-secondary hover:bg-white/5 hover:text-Selected transition-colors cursor-pointer"
                    >
                      <Check className="size-3.5" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <SheetContainer />
    </div>
  );
};

export default NotificationPage;
