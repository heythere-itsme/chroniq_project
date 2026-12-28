"use client";

import type { FriendInfo } from "@/index";
import { getFriends, getRequest } from "@/lib/friends/function";
import { createClient } from "@/lib/supabase/client";
import { AlertCircle, Inbox, RefreshCw, UserPlus } from "lucide-react";
import React, { useCallback, useEffect, useId, useState } from "react";
import { TabDash } from "../DashboardPage/dash-tabs";
import InboxPage from "./Inbox";
import Request from "./Request";
import SearchBar from "./SearchBar";

type SidebarProps = {
  currentUserId?: string;
  selectedChatId?: string | null;
  onSelectFriend: (friend: FriendInfo) => void;
  refreshSignal?: number;
};

const Sidebar = ({
  currentUserId,
  selectedChatId,
  onSelectFriend,
  refreshSignal = 0,
}: SidebarProps) => {
  const [friends, setFriends] = useState<FriendInfo[]>([]);
  const [requests, setRequests] = useState<FriendInfo[]>([]);
  const [currentTab, setCurrentTab] = useState<"Inbox" | "Request">("Inbox");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const channelId = useId();

  const loadLists = useCallback(async () => {
    setError(null);
    const [friendsRes, reqRes] = await Promise.all([
      getFriends(currentUserId),
      getRequest(currentUserId),
    ]);

    const firstError = friendsRes.error || reqRes.error;
    if (firstError) {
      setError(firstError);
    }
    setFriends(friendsRes.data);
    setRequests(reqRes.data);
    setIsLoading(false);
  }, [currentUserId]);

  useEffect(() => {
    loadLists();
  }, [loadLists, refreshSignal]);

  // Keep friend list & incoming requests synced in realtime.
  useEffect(() => {
    if (!currentUserId) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`friends-sidebar-${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat" },
        () => {
          loadLists();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUserId, channelId, loadLists]);

  const tabData: Array<{
    name: "Inbox" | "Request";
    label: string;
    icon: React.JSX.Element;
  }> = [
    { name: "Inbox", label: `Inbox${friends.length ? ` (${friends.length})` : ""}`, icon: <Inbox size={18} /> },
    {
      name: "Request",
      label: `Requests${requests.length ? ` (${requests.length})` : ""}`,
      icon: <UserPlus size={18} />,
    },
  ];

  return (
    <aside className="bg-Secondary border border-white/10 rounded-[12px] p-3 flex flex-col gap-3 w-full md:w-[290px] lg:w-[310px] shrink-0 h-full min-h-0 overflow-hidden">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-semibold">Friends</h3>
        <button
          type="button"
          onClick={() => {
            setIsLoading(true);
            loadLists();
          }}
          aria-label="Refresh friends list"
          className="rounded-[6px] p-1 text-text-secondary hover:text-text-primary hover:bg-primary-light transition-colors cursor-pointer"
        >
          <RefreshCw className="size-4" />
        </button>
      </div>

      <SearchBar currentUserId={currentUserId} onRequestSent={loadLists} />

      <div
        role="tablist"
        aria-label="Friend lists"
        className="flex items-center gap-2 border-b border-white/10 pb-2 shrink-0"
      >
        {tabData.map(({ name, label, icon }) => (
          <TabDash
            key={name}
            name={label}
            isActive={currentTab === name}
            Click={() => setCurrentTab(name)}
            compo={icon}
          />
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[8px] border border-alert-accent/40 bg-alert-accent/10 px-2.5 py-2 flex items-start justify-between gap-2 text-xs shrink-0"
        >
          <div className="flex items-start gap-2 min-w-0">
            <AlertCircle className="size-4 text-alert-accent shrink-0 mt-0.5" />
            <span className="text-text-primary break-words">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              loadLists();
            }}
            className="text-Selected hover:underline shrink-0 cursor-pointer font-medium"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
        {currentTab === "Inbox" ? (
          <InboxPage
            data={friends}
            selectedChatId={selectedChatId}
            isLoading={isLoading}
            onSelect={onSelectFriend}
          />
        ) : (
          <Request data={requests} isLoading={isLoading} onUpdated={loadLists} />
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
