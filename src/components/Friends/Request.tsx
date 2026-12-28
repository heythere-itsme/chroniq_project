"use client";

import type { FriendInfo } from "@/index";
import { respondToRequest } from "@/lib/friends/function";
import { Ban, Check, Loader2, UserPlus, X } from "lucide-react";
import React, { useState } from "react";
import { Skeleton } from "../ui/skeleton";
import FriendRow from "./FriendRow";

type RequestProps = {
  data: FriendInfo[];
  isLoading?: boolean;
  onUpdated?: () => void;
};

const Request = ({ data: requests, isLoading = false, onUpdated }: RequestProps) => {
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleAction = async (
    chatId: string,
    action: "accept" | "decline" | "block"
  ) => {
    if (busyId) return;
    setBusyId(chatId);
    try {
      const res = await respondToRequest({ chatId, action });
      if (res.ok) {
        onUpdated?.();
      }
    } finally {
      setBusyId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="rounded-[8px] border border-dashed border-white/10 px-4 py-8 text-center space-y-1.5">
        <UserPlus className="size-6 mx-auto text-text-secondary" />
        <p className="text-sm font-medium">No pending requests</p>
        <p className="text-xs text-text-secondary">
          Incoming friend requests will show up here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {requests.map((f) => {
        const busy = busyId === f.chat_id;
        return (
          <FriendRow
            key={f.chat_id}
            url={f.avatar_url}
            name={f.name}
            lastMsg={f.user_name ? `@${f.user_name}` : "Wants to connect"}
            actions={
              busy ? (
                <Loader2 className="size-4 animate-spin text-text-secondary mr-1" />
              ) : (
                <>
                  <button
                    type="button"
                    aria-label={`Accept friend request from ${f.name}`}
                    onClick={() => handleAction(f.chat_id, "accept")}
                    className="rounded-[6px] p-1.5 bg-Selected/20 hover:bg-Selected text-Selected hover:text-black transition-colors cursor-pointer"
                  >
                    <Check className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Decline friend request from ${f.name}`}
                    onClick={() => handleAction(f.chat_id, "decline")}
                    className="rounded-[6px] p-1.5 bg-primary-light hover:bg-white/15 text-text-secondary hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Block ${f.name}`}
                    onClick={() => handleAction(f.chat_id, "block")}
                    className="rounded-[6px] p-1.5 bg-alert-accent/15 hover:bg-alert-accent text-alert-accent hover:text-white transition-colors cursor-pointer"
                  >
                    <Ban className="size-3.5" />
                  </button>
                </>
              )
            }
          />
        );
      })}
    </div>
  );
};

export default Request;
