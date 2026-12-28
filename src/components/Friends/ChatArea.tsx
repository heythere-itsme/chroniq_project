"use client";

import type { FriendInfo, messgType } from "@/index";
import {
  extractMessageText,
  getMsg,
  mergeMessages,
  sendMsg,
  type UIMessage,
} from "@/lib/friends/function";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { format, isSameDay, isToday, isYesterday } from "date-fns";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  Loader2,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  SendHorizontal,
  Trash2,
} from "lucide-react";
import { nanoid } from "nanoid";
import Image from "next/image";
import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Skeleton } from "../ui/skeleton";
import { emitMascot, useMascotStore } from "@/lib/utils/mascotStore";

const formatDayDivider = (date: Date) => {
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d, yyyy");
};

const renderTextWithLinks = (text: string, keyPrefix: string) => {
  const urlRegex = /(https?:\/\/[^\s<>"']+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, idx) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={`${keyPrefix}-link-${idx}`}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-white/60 hover:decoration-white break-all"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={`${keyPrefix}-txt-${idx}`}>{part}</React.Fragment>;
  });
};

/**
 * Safely renders plain text, inline `code`, fenced ```code``` blocks, and clickable
 * http(s) URLs without dangerouslySetInnerHTML.
 */
const MessageBody = ({ text }: { text: string }) => {
  const segments = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-1.5 text-sm leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
      {segments.map((seg, idx) => {
        if (seg.startsWith("```") && seg.endsWith("```") && seg.length >= 6) {
          const code = seg.slice(3, -3).replace(/^\n/, "");
          return (
            <pre
              key={`pre-${idx}`}
              className="rounded-[6px] bg-black/40 border border-white/10 p-2.5 text-xs font-mono overflow-x-auto max-w-full"
            >
              <code>{code}</code>
            </pre>
          );
        }

        const inlineParts = seg.split(/(`[^`\n]+`)/g);
        return (
          <span key={`seg-${idx}`}>
            {inlineParts.map((part, j) => {
              if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
                return (
                  <code
                    key={`code-${idx}-${j}`}
                    className="rounded-[4px] bg-black/35 px-1 py-0.5 text-[12px] font-mono break-all"
                  >
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return renderTextWithLinks(part, `${idx}-${j}`);
            })}
          </span>
        );
      })}
    </div>
  );
};

type ChatAreaProps = {
  friend: FriendInfo | null;
  currentUserId?: string;
  onBack?: () => void;
  onMessageActivity?: () => void;
};

const ChatArea = ({
  friend,
  currentUserId,
  onBack,
  onMessageActivity,
}: ChatAreaProps) => {
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [unreadBelow, setUnreadBelow] = useState(0);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isNearBottomRef = useRef(true);
  const sendingRef = useRef(false);
  const activeChatRef = useRef<string | null>(null);
  const channelId = useId();

  const chatId = friend?.chat_id ?? null;

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    isNearBottomRef.current = true;
    setUnreadBelow(0);
  }, []);

  const fetchMessages = useCallback(
    async (targetChatId: string) => {
      setIsLoading(true);
      setLoadError(null);
      const { data, error } = await getMsg(targetChatId);

      // Ignore stale response if user switched conversations during fetch.
      if (activeChatRef.current !== targetChatId) return;

      setIsLoading(false);
      if (error) {
        emitMascot("api:error");
        setLoadError(error);
        return;
      }

      setMessages(data);
      requestAnimationFrame(() => scrollToBottom("auto"));
    },
    [scrollToBottom]
  );

  useEffect(() => {
    activeChatRef.current = chatId;
    setDraft("");
    setMessages([]);
    setLoadError(null);
    setUnreadBelow(0);
    isNearBottomRef.current = true;
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    if (chatId) {
      fetchMessages(chatId);
    }
  }, [chatId, fetchMessages]);

  // Realtime message subscription scoped cleanly to the active conversation.
  useEffect(() => {
    if (!chatId) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`chat-messages-${chatId}-${channelId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `chat_id=eq.${chatId}`,
        },
        (payload) => {
          const row = payload.new as messgType;
          const wasNearBottom = isNearBottomRef.current;
          setMessages((prev) => mergeMessages(prev, { ...row, status: "sent" }));
          onMessageActivity?.();

          if (wasNearBottom || row.sender_id === currentUserId) {
            requestAnimationFrame(() => scrollToBottom("smooth"));
          } else {
            setUnreadBelow((n) => n + 1);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
          filter: `chat_id=eq.${chatId}`,
        },
        (payload) => {
          const row = payload.new as messgType;
          setMessages((prev) => mergeMessages(prev, { ...row, status: "sent" }));
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "messages",
          filter: `chat_id=eq.${chatId}`,
        },
        (payload) => {
          const deletedId = (payload.old as { id?: string })?.id;
          if (!deletedId) return;
          setMessages((prev) => prev.filter((m) => m.id !== deletedId));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatId, channelId, currentUserId, onMessageActivity, scrollToBottom]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom <= 120;
    isNearBottomRef.current = nearBottom;
    if (nearBottom) {
      setUnreadBelow(0);
    }
  };

  const adjustTextareaHeight = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  };

  const dispatchMessage = async (text: string, existingClientId?: string) => {
    if (!chatId || !currentUserId) {
      toast.error("Sign in and select a conversation to send messages.");
      return;
    }

    const trimmed = text.trim();
    if (!trimmed || sendingRef.current) return;

    sendingRef.current = true;
    setIsSending(true);
    emitMascot("chat:thinking");

    const clientId = existingClientId ?? `temp-${nanoid()}`;
    const optimistic: UIMessage = {
      id: clientId,
      clientId,
      chat_id: chatId,
      sender_id: currentUserId,
      content: { text: trimmed },
      type: "text",
      created_at: new Date().toISOString(),
      status: "sending",
      errorMessage: undefined,
    };

    setMessages((prev) => mergeMessages(prev, optimistic));
    requestAnimationFrame(() => scrollToBottom("smooth"));

    try {
      const { data, error } = await sendMsg({
        chatId,
        senderId: currentUserId,
        text: trimmed,
      });

      if (activeChatRef.current !== chatId) return;

      if (error || !data) {
        setMessages((prev) =>
          prev.map((m) =>
            m.clientId === clientId
              ? {
                  ...m,
                  status: "error",
                  errorMessage: error ?? "Message failed to send.",
                }
              : m
          )
        );
        emitMascot("api:error");
        toast.error(error ?? "Failed to send message.");
        return;
      }

      if (useMascotStore.getState().mood === "thinking") {
        useMascotStore.getState().clearComment();
        useMascotStore.getState().setMood("idle");
      }
      setMessages((prev) =>
        mergeMessages(prev, { ...data, clientId, status: "sent" })
      );
      onMessageActivity?.();
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draft.trim() || sendingRef.current) return;
    const text = draft;
    setDraft("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    await dispatchMessage(text);
  };

  const handleRetryMessage = async (msg: UIMessage) => {
    await dispatchMessage(extractMessageText(msg.content), msg.clientId);
  };

  const handleRemoveFailed = (clientId?: string) => {
    if (!clientId) return;
    setMessages((prev) => prev.filter((m) => m.clientId !== clientId));
  };

  if (!friend) {
    return (
      <section className="flex-1 min-w-0 min-h-0 h-full rounded-[12px] bg-primary-light border border-white/10 flex flex-col items-center justify-center p-6 text-center gap-3">
        <div className="size-12 rounded-full bg-Secondary border border-white/10 flex items-center justify-center">
          <MessageSquare className="size-6 text-text-secondary" />
        </div>
        <h3 className="font-semibold">Select a conversation</h3>
        <p className="text-sm text-text-secondary max-w-sm">
          Choose a friend from the inbox or search by username to start messaging.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label={`Chat with ${friend.name}`}
      className="flex-1 min-w-0 min-h-0 h-full rounded-[12px] bg-primary-light border border-white/10 flex flex-col overflow-hidden"
    >
      {/* Header */}
      <header className="shrink-0 flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-Secondary/80">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to friends list"
            className="md:hidden rounded-[6px] p-1.5 hover:bg-primary-light text-text-primary cursor-pointer"
          >
            <ArrowLeft className="size-5" />
          </button>
        )}

        <div className="size-9 rounded-full overflow-hidden bg-primary-light shrink-0 flex items-center justify-center border border-white/10">
          {friend.avatar_url ? (
            <Image
              src={friend.avatar_url}
              width={36}
              height={36}
              alt={`${friend.name} avatar`}
              className="size-9 rounded-full object-cover"
            />
          ) : (
            <span className="text-xs font-semibold">
              {friend.name?.[0]?.toUpperCase() ?? "?"}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="font-semibold truncate">{friend.name}</h4>
          <p className="text-xs text-text-secondary truncate">
            {friend.user_name ? `@${friend.user_name}` : ""}
            {friend.status === "pending" ? " · Request pending" : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={() => chatId && fetchMessages(chatId)}
          disabled={isLoading}
          aria-label="Reload messages"
          className="rounded-[6px] p-1.5 text-text-secondary hover:text-text-primary hover:bg-primary-light transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
        </button>
      </header>

      {/* Messages area */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto overflow-x-hidden px-4 py-4 space-y-3"
        >
          {isLoading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading messages">
              <Skeleton className="h-12 w-2/3" />
              <Skeleton className="h-12 w-1/2 ml-auto" />
              <Skeleton className="h-16 w-3/4" />
              <Skeleton className="h-10 w-2/5 ml-auto" />
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="rounded-[10px] border border-alert-accent/40 bg-alert-accent/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertCircle className="size-5 text-alert-accent shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">Failed to load messages</p>
                  <p className="text-xs text-text-secondary break-words">
                    {loadError}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => chatId && fetchMessages(chatId)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-[6px] bg-Secondary border border-white/15 px-3 py-1.5 text-xs font-medium hover:bg-primary-dark cursor-pointer"
              >
                <RefreshCw className="size-3.5" />
                Retry
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-2 py-12">
              <MessageSquare className="size-8 text-text-secondary" />
              <p className="text-sm font-medium">No messages yet</p>
              <p className="text-xs text-text-secondary">
                Send a message to start the conversation with {friend.name}.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isOwn = msg.sender_id === currentUserId;
              const created = new Date(msg.created_at);
              const validDate = !Number.isNaN(created.getTime());
              const prev = messages[idx - 1];
              const prevDate = prev ? new Date(prev.created_at) : null;
              const showDayDivider =
                validDate && (!prevDate || Number.isNaN(prevDate.getTime()) || !isSameDay(created, prevDate));
              const text = extractMessageText(msg.content);

              return (
                <React.Fragment key={msg.clientId ?? msg.id}>
                  {showDayDivider && (
                    <div className="flex items-center justify-center my-2">
                      <span className="rounded-full bg-Secondary border border-white/10 px-3 py-0.5 text-[11px] text-text-secondary">
                        {formatDayDivider(created)}
                      </span>
                    </div>
                  )}

                  <div
                    className={cn(
                      "flex flex-col gap-1 min-w-0",
                      isOwn ? "items-end" : "items-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] sm:max-w-[75%] min-w-0 rounded-[12px] px-3.5 py-2 border",
                        isOwn
                          ? "bg-Selected/20 border-Selected/40 rounded-br-[4px]"
                          : "bg-Secondary border-white/10 rounded-bl-[4px]",
                        msg.status === "error" && "border-alert-accent/60 bg-alert-accent/10"
                      )}
                    >
                      <MessageBody text={text} />

                      <div
                        className={cn(
                          "mt-1 flex items-center gap-1.5 text-[10px] text-text-secondary",
                          isOwn ? "justify-end" : "justify-start"
                        )}
                      >
                        {validDate && (
                          <time dateTime={created.toISOString()} className="tabular-nums">
                            {format(created, "HH:mm")}
                          </time>
                        )}
                        {isOwn && msg.status === "sending" && (
                          <span className="inline-flex items-center gap-1">
                            <Loader2 className="size-2.5 animate-spin" /> Sending
                          </span>
                        )}
                        {isOwn && msg.status === "error" && (
                          <span className="text-alert-accent font-medium">Failed</span>
                        )}
                      </div>
                    </div>

                    {msg.status === "error" && (
                      <div className="flex items-center gap-2 text-[11px] text-alert-accent px-1">
                        <span className="truncate max-w-[220px]">
                          {msg.errorMessage ?? "Failed to send"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRetryMessage(msg)}
                          className="inline-flex items-center gap-1 text-text-primary hover:underline cursor-pointer font-medium"
                        >
                          <RotateCcw className="size-3" />
                          Retry
                        </button>
                        <button
                          type="button"
                          aria-label="Remove failed message"
                          onClick={() => handleRemoveFailed(msg.clientId)}
                          className="text-text-secondary hover:text-alert-accent cursor-pointer"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </React.Fragment>
              );
            })
          )}
        </div>

        {/* Scroll-to-latest pill when reading older messages */}
        {unreadBelow > 0 && (
          <button
            type="button"
            onClick={() => scrollToBottom("smooth")}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-Selected px-3 py-1.5 text-xs font-semibold !text-black shadow-lg cursor-pointer hover:brightness-110 transition"
          >
            <ArrowDown className="size-3.5" stroke="#000" />
            {unreadBelow} new message{unreadBelow === 1 ? "" : "s"}
          </button>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-white/10 bg-Secondary/80 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            disabled={!currentUserId}
            placeholder={
              currentUserId
                ? `Message ${friend.name}... (Enter to send, Shift+Enter for newline)`
                : "Sign in to send messages"
            }
            aria-label="Type a message"
            onChange={(e) => {
              setDraft(e.target.value);
              adjustTextareaHeight(e.target);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            className="flex-1 min-w-0 resize-none max-h-36 rounded-[8px] border border-white/10 bg-primary-dark px-3 py-2 text-sm leading-relaxed placeholder:text-text-secondary focus:border-Selected/60 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!draft.trim() || isSending || !currentUserId}
            aria-label="Send message"
            className="shrink-0 h-9 w-9 rounded-[8px] bg-Selected flex items-center justify-center transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSending ? (
              <Loader2 className="size-4 animate-spin" stroke="#000" />
            ) : (
              <SendHorizontal className="size-4" stroke="#000" />
            )}
          </button>
        </div>
      </form>
    </section>
  );
};

export default ChatArea;
