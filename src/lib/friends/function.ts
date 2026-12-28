"use client";

import type { chatType, FriendInfo, MessageContent, messgType } from "@/index";
import { toast } from "sonner";
import { createClient } from "../supabase/client";

export type UserSearchResult = {
  id: string;
  name: string;
  user_name: string;
  avatar_url: string;
};

export type UIMessage = messgType & {
  clientId?: string;
  status?: "sending" | "sent" | "error";
  errorMessage?: string;
};

export const extractMessageText = (content: MessageContent | null | undefined): string => {
  if (content == null) return "";
  if (typeof content === "string") return content;
  if (typeof content === "object" && "text" in content && typeof content.text === "string") {
    return content.text;
  }
  try {
    return JSON.stringify(content);
  } catch {
    return "";
  }
};

export const getCurrentAuthUser = async () => {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    console.error("No authenticated user:", error.message);
    return null;
  }
  return data.user;
};

export const searchUsers = async (
  query: string,
  excludeUserId?: string
): Promise<{ data: UserSearchResult[]; error?: string }> => {
  const trimmed = query.trim();
  if (!trimmed) return { data: [] };

  const supabase = createClient();
  let req = supabase
    .from("user_info")
    .select("id, user_name, avatar_url, name")
    .ilike("user_name", `%${trimmed}%`)
    .limit(6);

  if (excludeUserId) {
    req = req.neq("id", excludeUserId);
  }

  const { data, error } = await req;
  if (error) {
    return { data: [], error: error.message };
  }
  return { data: (data ?? []) as UserSearchResult[] };
};

export const handleRequest = async ({
  frndid,
}: {
  frndid: string;
}): Promise<{ ok: boolean; error?: string }> => {
  const supabase = createClient();
  const user = await getCurrentAuthUser();

  if (!user) {
    toast.error("Please log in to send friend requests.");
    return { ok: false, error: "Not authenticated" };
  }

  if (frndid === user.id) {
    toast.warning("You cannot send a request to yourself.");
    return { ok: false, error: "Self request" };
  }

  // Check both directions to prevent duplicate or blocked relationships.
  const { data: existingRows, error: checkError } = await supabase
    .from("chat")
    .select("id, status, created_by, reciever")
    .or(
      `and(created_by.eq.${user.id},reciever.eq.${frndid}),and(created_by.eq.${frndid},reciever.eq.${user.id})`
    );

  if (checkError) {
    toast.error(`Could not verify existing request: ${checkError.message}`);
    return { ok: false, error: checkError.message };
  }

  const existing = (existingRows ?? [])[0] as chatType | undefined;
  if (existing) {
    if (existing.status === "blocked") {
      toast.error("Cannot send request to this user.");
      return { ok: false, error: "Blocked" };
    }
    if (existing.status === "friends") {
      toast.info("You are already friends.");
      return { ok: false, error: "Already friends" };
    }
    toast.warning("A friend request already exists.");
    return { ok: false, error: "Duplicate request" };
  }

  const { error: insertError } = await supabase.from("chat").insert({
    created_at: new Date().toISOString(),
    created_by: user.id,
    reciever: frndid,
    status: "pending",
  });

  if (insertError) {
    toast.error(`Error sending request: ${insertError.message}`);
    return { ok: false, error: insertError.message };
  }

  toast.success("Friend request sent!");
  return { ok: true };
};

export const respondToRequest = async ({
  chatId,
  action,
}: {
  chatId: string;
  action: "accept" | "decline" | "block";
}): Promise<{ ok: boolean; error?: string }> => {
  const supabase = createClient();

  if (action === "decline") {
    const { error } = await supabase.from("chat").delete().eq("id", chatId);
    if (error) {
      toast.error(`Failed to decline request: ${error.message}`);
      return { ok: false, error: error.message };
    }
    toast.success("Request declined.");
    return { ok: true };
  }

  const nextStatus: chatType["status"] = action === "accept" ? "friends" : "blocked";
  const { error } = await supabase
    .from("chat")
    .update({ status: nextStatus })
    .eq("id", chatId);

  if (error) {
    toast.error(`Failed to update request: ${error.message}`);
    return { ok: false, error: error.message };
  }

  toast.success(action === "accept" ? "Friend request accepted!" : "User blocked.");
  return { ok: true };
};

const hydrateFriends = async (
  rows: chatType[],
  currentUserId: string
): Promise<FriendInfo[]> => {
  if (rows.length === 0) return [];
  const supabase = createClient();

  const otherUserIds = Array.from(
    new Set(rows.map((row) => (row.created_by === currentUserId ? row.reciever : row.created_by)))
  );

  const { data: profiles, error: profileError } = await supabase
    .from("user_info")
    .select("id, name, user_name, avatar_url")
    .in("id", otherUserIds);

  if (profileError) {
    throw new Error(profileError.message);
  }

  const profileMap = new Map<string, UserSearchResult>();
  for (const p of (profiles ?? []) as UserSearchResult[]) {
    profileMap.set(p.id, p);
  }

  // Fetch latest message previews safely; do not fail friend list if messages table is unavailable.
  const latestMap = new Map<string, { text: string; createdAt: string }>();
  try {
    const chatIds = rows.map((r) => r.id);
    const { data: recentMsgs } = await supabase
      .from("messages")
      .select("chat_id, content, created_at")
      .in("chat_id", chatIds)
      .order("created_at", { ascending: false });

    for (const msg of recentMsgs ?? []) {
      if (!latestMap.has(msg.chat_id)) {
        latestMap.set(msg.chat_id, {
          text: extractMessageText(msg.content),
          createdAt: String(msg.created_at),
        });
      }
    }
  } catch {
    // Non-fatal: previews remain empty until messages table is ready.
  }

  const result: FriendInfo[] = [];
  for (const row of rows) {
    const otherId = row.created_by === currentUserId ? row.reciever : row.created_by;
    const profile = profileMap.get(otherId);
    if (!profile) continue;
    const preview = latestMap.get(row.id);

    result.push({
      id: profile.id,
      chat_id: row.id,
      name: profile.name,
      user_name: profile.user_name,
      avatar_url: profile.avatar_url,
      status: row.status,
      created_by: row.created_by,
      last_message: preview?.text ?? "",
      last_message_at: preview?.createdAt ?? null,
    });
  }

  // Sort conversations by most recent activity first.
  result.sort((a, b) => {
    const ta = a.last_message_at ? new Date(a.last_message_at).getTime() : 0;
    const tb = b.last_message_at ? new Date(b.last_message_at).getTime() : 0;
    return tb - ta;
  });

  return result;
};

export const getFriends = async (
  currentUserId?: string
): Promise<{ data: FriendInfo[]; error?: string }> => {
  const userId = currentUserId ?? (await getCurrentAuthUser())?.id;
  if (!userId) return { data: [], error: "Not authenticated" };

  const supabase = createClient();
  const { data: rows, error } = await supabase
    .from("chat")
    .select("*")
    .or(
      `and(created_by.eq.${userId},status.neq.blocked),and(reciever.eq.${userId},status.eq.friends)`
    );

  if (error) {
    return { data: [], error: error.message };
  }

  try {
    const hydrated = await hydrateFriends((rows ?? []) as chatType[], userId);
    return { data: hydrated };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : "Failed to load friends",
    };
  }
};

export const getRequest = async (
  currentUserId?: string
): Promise<{ data: FriendInfo[]; error?: string }> => {
  const userId = currentUserId ?? (await getCurrentAuthUser())?.id;
  if (!userId) return { data: [], error: "Not authenticated" };

  const supabase = createClient();
  const { data: rows, error } = await supabase
    .from("chat")
    .select("*")
    .eq("reciever", userId)
    .eq("status", "pending");

  if (error) {
    return { data: [], error: error.message };
  }

  try {
    const hydrated = await hydrateFriends((rows ?? []) as chatType[], userId);
    return { data: hydrated };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : "Failed to load requests",
    };
  }
};

export const getMsg = async (
  chatId: string
): Promise<{ data: UIMessage[]; error?: string }> => {
  if (!chatId) return { data: [] };

  const supabase = createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("chat_id", chatId)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  const normalized: UIMessage[] = ((data ?? []) as messgType[]).map((m) => ({
    ...m,
    status: "sent",
  }));

  return { data: normalized };
};

export const sendMsg = async ({
  chatId,
  senderId,
  text,
}: {
  chatId: string;
  senderId: string;
  text: string;
}): Promise<{ data?: messgType; error?: string }> => {
  const trimmed = text.trim();
  if (!trimmed) return { error: "Message cannot be empty." };

  const supabase = createClient();
  const { data, error } = await supabase
    .from("messages")
    .insert({
      chat_id: chatId,
      sender_id: senderId,
      content: { text: trimmed },
      type: "text",
    })
    .select("*")
    .single();

  if (error) {
    return { error: error.message };
  }

  return { data: data as messgType };
};

/**
 * Deterministically merges and deduplicates messages by server `id` or `clientId`
 * so optimistic sends and Supabase realtime INSERT events never duplicate or reorder.
 */
export const mergeMessages = (
  existing: UIMessage[],
  incoming: UIMessage
): UIMessage[] => {
  const byIdIndex = existing.findIndex((m) => m.id === incoming.id);
  if (byIdIndex !== -1) {
    const next = [...existing];
    next[byIdIndex] = { ...next[byIdIndex], ...incoming, status: incoming.status ?? "sent" };
    return sortMessages(next);
  }

  if (incoming.clientId) {
    const byClientIndex = existing.findIndex((m) => m.clientId === incoming.clientId);
    if (byClientIndex !== -1) {
      const next = [...existing];
      next[byClientIndex] = { ...incoming, status: incoming.status ?? "sent" };
      return sortMessages(next);
    }
  }

  // Reconcile realtime INSERT arriving before HTTP response replaces a "sending" optimistic entry.
  if (incoming.status !== "sending" && incoming.status !== "error") {
    const incomingText = extractMessageText(incoming.content);
    const incomingTime = new Date(incoming.created_at).getTime();
    const optimisticMatch = existing.findIndex(
      (m) =>
        m.status === "sending" &&
        m.sender_id === incoming.sender_id &&
        m.chat_id === incoming.chat_id &&
        extractMessageText(m.content) === incomingText &&
        Math.abs(new Date(m.created_at).getTime() - incomingTime) < 15_000
    );
    if (optimisticMatch !== -1) {
      const next = [...existing];
      next[optimisticMatch] = {
        ...incoming,
        clientId: existing[optimisticMatch].clientId,
        status: "sent",
      };
      return sortMessages(next);
    }
  }

  return sortMessages([...existing, incoming]);
};

export const sortMessages = (list: UIMessage[]): UIMessage[] => {
  return [...list].sort((a, b) => {
    const diff = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
};
