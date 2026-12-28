"use client";

import type { FriendInfo, meetingType, taskType } from "@/index";
import { getFriends, getRequest } from "@/lib/friends/function";
import { useData } from "@/lib/(fetchings)/fetchClient";
import { createClient } from "@/lib/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { differenceInCalendarDays, isBefore, startOfDay } from "date-fns";
import { useCallback, useEffect, useId, useMemo, useState } from "react";

export type NotificationCategory = "task" | "meeting" | "request" | "message";

export type NotificationItem = {
  id: string;
  category: NotificationCategory;
  title: string;
  subtitle: string;
  timestamp: string;
  severity: "overdue" | "today" | "upcoming" | "social";
  href: string;
  read: boolean;
  task?: taskType;
  meeting?: meetingType;
  friend?: FriendInfo;
};

const READ_STORAGE_KEY = "chroniq:notifications-read";

function loadReadIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v) => typeof v === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function saveReadIds(ids: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    // Cap history to avoid unbounded storage growth
    const list = Array.from(ids).slice(-250);
    window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

function parseLocalDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const s = String(value);
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (dateOnly && !s.includes("T")) {
    return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function useNotifications() {
  const queryClient = useQueryClient();
  const channelId = useId();
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setReadIds(loadReadIds());
    setHydrated(true);
  }, []);

  const tasksQuery = useData({ table: "tasks", date: "end_date" });
  const meetingsQuery = useData({ table: "meetings", date: "date_time" });

  const requestsQuery = useQuery({
    queryKey: ["friend-requests"],
    queryFn: async () => {
      const res = await getRequest();
      if (res.error && res.error !== "Not authenticated") throw new Error(res.error);
      return res.data;
    },
    staleTime: 60_000,
  });

  const friendsQuery = useQuery({
    queryKey: ["friend-previews"],
    queryFn: async () => {
      const res = await getFriends();
      if (res.error && res.error !== "Not authenticated") throw new Error(res.error);
      return res.data;
    },
    staleTime: 60_000,
  });

  // Subscribe to realtime social changes so requests & messages stay live
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`notifications-social-${channelId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "chat" }, () => {
        queryClient.invalidateQueries({ queryKey: ["friend-requests"] });
        queryClient.invalidateQueries({ queryKey: ["friend-previews"] });
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, () => {
        queryClient.invalidateQueries({ queryKey: ["friend-previews"] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, channelId]);

  const items = useMemo<NotificationItem[]>(() => {
    const now = new Date();
    const todayStart = startOfDay(now);
    const out: NotificationItem[] = [];

    const tasks = (tasksQuery.data ?? []) as taskType[];
    for (const task of tasks) {
      if (task.is_deleted || task.is_completed) continue;
      const due = parseLocalDate(task.end_date);
      if (!due) continue;
      const daysDiff = differenceInCalendarDays(startOfDay(due), todayStart);

      if (daysDiff < 0) {
        const overdueDays = Math.abs(daysDiff);
        out.push({
          id: `task-overdue-${task.id}-${due.toISOString().slice(0, 10)}`,
          category: "task",
          title: task.task_title,
          subtitle: `Overdue by ${overdueDays} day${overdueDays === 1 ? "" : "s"} · ${task.activity_status}`,
          timestamp: due.toISOString(),
          severity: "overdue",
          href: "/u/task",
          read: readIds.has(`task-overdue-${task.id}-${due.toISOString().slice(0, 10)}`),
          task,
        });
      } else if (daysDiff === 0) {
        out.push({
          id: `task-today-${task.id}-${due.toISOString().slice(0, 10)}`,
          category: "task",
          title: task.task_title,
          subtitle: `Due today · ${task.task_priority} priority`,
          timestamp: due.toISOString(),
          severity: "today",
          href: "/u/task",
          read: readIds.has(`task-today-${task.id}-${due.toISOString().slice(0, 10)}`),
          task,
        });
      } else if (daysDiff === 1) {
        out.push({
          id: `task-tomorrow-${task.id}-${due.toISOString().slice(0, 10)}`,
          category: "task",
          title: task.task_title,
          subtitle: `Due tomorrow · ${task.activity_status}`,
          timestamp: due.toISOString(),
          severity: "upcoming",
          href: "/u/task",
          read: readIds.has(`task-tomorrow-${task.id}-${due.toISOString().slice(0, 10)}`),
          task,
        });
      }
    }

    const meetings = (meetingsQuery.data ?? []) as meetingType[];
    for (const meeting of meetings) {
      if (meeting.is_deleted || meeting.is_completed) continue;
      const dt = parseLocalDate(meeting.date_time);
      if (!dt) continue;
      const hoursDiff = (dt.getTime() - now.getTime()) / (1000 * 60 * 60);
      if (hoursDiff < -2 || hoursDiff > 48) continue;

      const isPastStart = isBefore(dt, now);
      const daysDiff = differenceInCalendarDays(startOfDay(dt), todayStart);
      const timeText = dt.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const id = `meeting-${meeting.id}-${dt.toISOString().slice(0, 13)}`;
      out.push({
        id,
        category: "meeting",
        title: meeting.title,
        subtitle: `${isPastStart ? "Started at" : daysDiff === 0 ? "Today at" : daysDiff === 1 ? "Tomorrow at" : "Upcoming"} ${timeText}${meeting.venue ? ` · ${meeting.venue}` : ""}`,
        timestamp: dt.toISOString(),
        severity: isPastStart || daysDiff === 0 ? "today" : "upcoming",
        href: "/u/meeting",
        read: readIds.has(id),
        meeting,
      });
    }

    const requests = requestsQuery.data ?? [];
    for (const req of requests) {
      const id = `req-${req.chat_id}`;
      out.push({
        id,
        category: "request",
        title: `${req.name} sent a friend request`,
        subtitle: req.user_name ? `@${req.user_name}` : "Pending request",
        timestamp: req.last_message_at ?? new Date().toISOString(),
        severity: "social",
        href: "/u/friends",
        read: readIds.has(id),
        friend: req,
      });
    }

    const friends = friendsQuery.data ?? [];
    for (const fr of friends) {
      if (!fr.last_message_at || !fr.last_message) continue;
      const msgTime = parseLocalDate(fr.last_message_at);
      if (!msgTime) continue;
      const ageHours = (now.getTime() - msgTime.getTime()) / (1000 * 60 * 60);
      if (ageHours > 72) continue;

      const id = `msg-${fr.chat_id}-${fr.last_message_at}`;
      out.push({
        id,
        category: "message",
        title: `Message from ${fr.name}`,
        subtitle: fr.last_message,
        timestamp: fr.last_message_at,
        severity: "social",
        href: "/u/friends",
        read: readIds.has(id),
        friend: fr,
      });
    }

    const severityRank: Record<NotificationItem["severity"], number> = {
      overdue: 0,
      social: 1,
      today: 2,
      upcoming: 3,
    };

    out.sort((a, b) => {
      if (a.read !== b.read) return a.read ? 1 : -1;
      const rankDiff = severityRank[a.severity] - severityRank[b.severity];
      if (rankDiff !== 0) return rankDiff;
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });

    return out;
  }, [tasksQuery.data, meetingsQuery.data, requestsQuery.data, friendsQuery.data, readIds]);

  const markRead = useCallback((id: string) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      saveReadIds(next);
      return next;
    });
  }, []);

  const markAllRead = useCallback(() => {
    setReadIds((prev) => {
      const next = new Set(prev);
      for (const item of items) {
        next.add(item.id);
      }
      saveReadIds(next);
      return next;
    });
  }, [items]);

  const refetchAll = useCallback(() => {
    tasksQuery.refetch();
    meetingsQuery.refetch();
    requestsQuery.refetch();
    friendsQuery.refetch();
  }, [tasksQuery, meetingsQuery, requestsQuery, friendsQuery]);

  const isLoading =
    !hydrated ||
    (tasksQuery.isLoading && meetingsQuery.isLoading && requestsQuery.isLoading);
  const isFetching =
    tasksQuery.isFetching ||
    meetingsQuery.isFetching ||
    requestsQuery.isFetching ||
    friendsQuery.isFetching;
  const isError =
    tasksQuery.isError && meetingsQuery.isError && requestsQuery.isError;
  const errorMessage =
    tasksQuery.error instanceof Error
      ? tasksQuery.error.message
      : meetingsQuery.error instanceof Error
      ? meetingsQuery.error.message
      : undefined;

  const unreadCount = useMemo(
    () => items.reduce((acc, item) => acc + (item.read ? 0 : 1), 0),
    [items]
  );

  return {
    items,
    unreadCount,
    isLoading,
    isFetching,
    isError,
    errorMessage,
    markRead,
    markAllRead,
    refetchAll,
  };
}
