"use client";

import type { FriendInfo } from "@/index";
import { getCurrentAuthUser } from "@/lib/friends/function";
import { cn } from "@/lib/utils";
import React, { useCallback, useEffect, useState } from "react";
import ChatArea from "./ChatArea";
import Sidebar from "./Sidebar";

const FriendsWorkspace = () => {
  const [currentUserId, setCurrentUserId] = useState<string | undefined>(undefined);
  const [selectedFriend, setSelectedFriend] = useState<FriendInfo | null>(null);
  const [refreshSignal, setRefreshSignal] = useState(0);

  useEffect(() => {
    let active = true;
    getCurrentAuthUser().then((user) => {
      if (active) setCurrentUserId(user?.id);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleMessageActivity = useCallback(() => {
    setRefreshSignal((n) => n + 1);
  }, []);

  return (
    <div className="flex gap-3 w-full h-[calc(100dvh-130px)] lg:h-[calc(100dvh-96px)] min-h-[420px] min-w-0 overflow-hidden">
      <div
        className={cn(
          "h-full min-h-0 w-full md:w-auto shrink-0",
          selectedFriend ? "hidden md:block" : "block"
        )}
      >
        <Sidebar
          currentUserId={currentUserId}
          selectedChatId={selectedFriend?.chat_id ?? null}
          onSelectFriend={(friend) => setSelectedFriend(friend)}
          refreshSignal={refreshSignal}
        />
      </div>

      <div
        className={cn(
          "flex-1 min-w-0 min-h-0 h-full",
          selectedFriend ? "block" : "hidden md:block"
        )}
      >
        <ChatArea
          friend={selectedFriend}
          currentUserId={currentUserId}
          onBack={() => setSelectedFriend(null)}
          onMessageActivity={handleMessageActivity}
        />
      </div>
    </div>
  );
};

export default FriendsWorkspace;
