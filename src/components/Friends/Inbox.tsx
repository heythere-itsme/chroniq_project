"use client";

import type { FriendInfo } from "@/index";
import { format, isToday, isYesterday } from "date-fns";
import { MessageSquare } from "lucide-react";
import React from "react";
import { Skeleton } from "../ui/skeleton";
import FriendRow from "./FriendRow";

const formatPreviewTime = (value?: string | null) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  if (isToday(d)) return format(d, "HH:mm");
  if (isYesterday(d)) return "Yesterday";
  return format(d, "MMM d");
};

type InboxProps = {
  data: FriendInfo[];
  selectedChatId?: string | null;
  isLoading?: boolean;
  onSelect: (friend: FriendInfo) => void;
};

const Inbox = ({
  data: friends,
  selectedChatId,
  isLoading = false,
  onSelect,
}: InboxProps) => {
  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    );
  }

  if (friends.length === 0) {
    return (
      <div className="rounded-[8px] border border-dashed border-white/10 px-4 py-8 text-center space-y-1.5">
        <MessageSquare className="size-6 mx-auto text-text-secondary" />
        <p className="text-sm font-medium">No conversations yet</p>
        <p className="text-xs text-text-secondary">
          Search a username above to add a friend and start chatting.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {friends.map((f) => (
        <FriendRow
          key={f.chat_id}
          url={f.avatar_url}
          name={f.name}
          lastMsg={f.last_message}
          time={formatPreviewTime(f.last_message_at)}
          statusBadge={f.status === "pending" ? "Pending" : undefined}
          isActive={selectedChatId === f.chat_id}
          onClick={() => onSelect(f)}
        />
      ))}
    </div>
  );
};

export default Inbox;
