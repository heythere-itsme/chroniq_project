"use client";

import {
  handleRequest,
  searchUsers,
  type UserSearchResult,
} from "@/lib/friends/function";
import { Loader2, Search, UserPlus } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

type SearchBarProps = {
  currentUserId?: string;
  onRequestSent?: () => void;
};

const SearchBar = ({ currentUserId, onRequestSent }: SearchBarProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setResults([]);
      setSearchError(null);
      setIsSearching(false);
      setShowDropdown(false);
      return;
    }

    const currentSeq = ++requestSeqRef.current;
    setIsSearching(true);
    setSearchError(null);

    const timer = setTimeout(async () => {
      const { data, error } = await searchUsers(trimmed, currentUserId);
      // Ignore stale responses from earlier keystrokes.
      if (currentSeq !== requestSeqRef.current) return;

      setIsSearching(false);
      if (error) {
        setSearchError(error);
        setResults([]);
      } else {
        setResults(data);
      }
      setShowDropdown(true);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, currentUserId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddFriend = async (userId: string) => {
    if (pendingUserId) return;
    setPendingUserId(userId);
    try {
      const res = await handleRequest({ frndid: userId });
      if (res.ok) {
        setShowDropdown(false);
        setSearchQuery("");
        onRequestSent?.();
      }
    } finally {
      setPendingUserId(null);
    }
  };

  return (
    <div className="w-full relative" ref={dropdownRef}>
      <div className="relative flex items-center">
        <Search
          className="size-4 text-text-secondary absolute left-3 pointer-events-none"
          aria-hidden="true"
        />
        <input
          className="w-full bg-primary-dark border border-white/10 py-2 pl-9 pr-9 rounded-[8px] text-sm placeholder:text-text-secondary hover:border-white/20 transition-colors"
          placeholder="Search username..."
          aria-label="Search users by username"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => {
            if (searchQuery.trim()) setShowDropdown(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setShowDropdown(false);
          }}
        />
        {isSearching && (
          <Loader2
            className="size-4 text-text-secondary animate-spin absolute right-3"
            aria-label="Searching"
          />
        )}
      </div>

      {showDropdown && (
        <div
          role="listbox"
          aria-label="User search results"
          className="absolute inset-x-0 top-[calc(100%+6px)] bg-primary-light border border-white/15 rounded-[8px] p-2 shadow-xl z-50 space-y-1 max-h-64 overflow-y-auto"
        >
          {searchError ? (
            <p className="text-xs text-alert-accent px-2 py-2">
              Search failed: {searchError}
            </p>
          ) : results.length === 0 && !isSearching ? (
            <p className="text-xs text-text-secondary px-2 py-2">
              No users found for &ldquo;{searchQuery.trim()}&rdquo;
            </p>
          ) : (
            results.map((user) => (
              <div
                key={user.id}
                role="option"
                aria-selected={false}
                className="py-1.5 rounded-[6px] px-2 items-center hover:bg-Secondary flex justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="size-8 rounded-full overflow-hidden bg-Secondary shrink-0 flex items-center justify-center border border-white/10">
                    {user.avatar_url ? (
                      <Image
                        src={user.avatar_url}
                        width={32}
                        height={32}
                        alt={user.name}
                        className="size-8 rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-semibold">
                        {user.name?.[0]?.toUpperCase() ?? "?"}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{user.user_name}</p>
                    <p className="text-xs text-text-secondary truncate">{user.name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={pendingUserId === user.id}
                  aria-label={`Send friend request to ${user.user_name}`}
                  onClick={() => handleAddFriend(user.id)}
                  className="shrink-0 rounded-[6px] p-1.5 bg-Secondary hover:bg-Selected hover:text-black transition-colors cursor-pointer disabled:opacity-50"
                >
                  {pendingUserId === user.id ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <UserPlus className="size-4" />
                  )}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
