"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { DEV_SESSION_COOKIE, DEV_USER_ID, DEV_USER_PROFILE } from "./config";

type Row = Record<string, unknown>;
type Listener = (payload: { eventType: "INSERT" | "UPDATE" | "DELETE"; new: Row; old: Row }) => void;

const STORAGE_KEY = "chroniq_local_dev_db_v1";

const isoDayOffset = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const isoTimeOffset = (offsetHours: number): string => {
  return new Date(Date.now() + offsetHours * 3600_000).toISOString();
};

const buildSeedData = (): Record<string, Row[]> => ({
  user_info: [
    { ...DEV_USER_PROFILE },
    {
      id: "00000000-0000-0000-0000-000000000002",
      name: "Maya Lin",
      user_name: "maya_design",
      user_email: "maya@chroniq.local",
      avatar_url: "",
      createdAt: isoTimeOffset(-72),
    },
    {
      id: "00000000-0000-0000-0000-000000000003",
      name: "Alex Rivera",
      user_name: "alex_dev",
      user_email: "alex@chroniq.local",
      avatar_url: "",
      createdAt: isoTimeOffset(-96),
    },
    {
      id: "00000000-0000-0000-0000-000000000004",
      name: "Sam Patel",
      user_name: "sam_pm",
      user_email: "sam@chroniq.local",
      avatar_url: "",
      createdAt: isoTimeOffset(-120),
    },
  ],
  tasks: [
    {
      id: "task-1",
      user_id: DEV_USER_ID,
      task_title: "Finalize Gantt timeline interactions",
      task_description: "Verify drag, resize, zoom, and range slider sync across viewports.",
      task_priority: "High",
      activity_status: "In Progress",
      start_date: isoDayOffset(-2),
      end_date: isoDayOffset(4),
      is_public: false,
      is_completed: false,
      is_deleted: false,
      completion_per: 65,
      completed_at: null,
      assign_to: [],
    },
    {
      id: "task-2",
      user_id: DEV_USER_ID,
      task_title: "Configure Supabase & Google OAuth",
      task_description: "Add NEXT_PUBLIC_SUPABASE_URL, anon key, and OAuth callback URL to .env.",
      task_priority: "High",
      activity_status: "Not Started",
      start_date: isoDayOffset(1),
      end_date: isoDayOffset(6),
      is_public: false,
      is_completed: false,
      is_deleted: false,
      completion_per: 10,
      completed_at: null,
      assign_to: [],
    },
    {
      id: "task-3",
      user_id: DEV_USER_ID,
      task_title: "Responsive QA sweep",
      task_description: "Check mobile drawer, chat master-detail toggle, and calendar scroll.",
      task_priority: "Low",
      activity_status: "Completed",
      start_date: isoDayOffset(-6),
      end_date: isoDayOffset(-1),
      is_public: false,
      is_completed: true,
      is_deleted: false,
      completion_per: 100,
      completed_at: isoTimeOffset(-20),
      assign_to: [],
    },
    {
      id: "task-4",
      user_id: DEV_USER_ID,
      task_title: "Backlog: draft notification feed",
      task_description: "Unscheduled task so you can test the quick-schedule action on Timeline.",
      task_priority: "Low",
      activity_status: "Not Started",
      start_date: null,
      end_date: null,
      is_public: false,
      is_completed: false,
      is_deleted: false,
      completion_per: 0,
      completed_at: null,
      assign_to: [],
    },
    {
      id: "task-5",
      user_id: DEV_USER_ID,
      task_title: "Sample inverted-date task",
      task_description: "End date precedes start date to verify Gantt warning handling.",
      task_priority: "High",
      activity_status: "In Progress",
      start_date: isoDayOffset(5),
      end_date: isoDayOffset(2),
      is_public: false,
      is_completed: false,
      is_deleted: false,
      completion_per: 30,
      completed_at: null,
      assign_to: [],
    },
  ],
  sub_tasks: [
    {
      id: "sub-1",
      task_id: "task-1",
      sub_task_title: "Test Day / Week / Month zoom",
      task_description: "Ensure Today marker stays centered",
      end_date: isoDayOffset(2),
      is_completed: true,
      priority: "High",
    },
  ],
  meetings: [
    {
      id: "meet-1",
      user_id: DEV_USER_ID,
      title: "Design review",
      description: "Walk through dark theme contrast and chat spacing.",
      date_time: isoTimeOffset(2),
      venue: "Google Meet",
      priority: "High",
      is_completed: false,
      is_deleted: false,
      invite: [],
    },
    {
      id: "meet-2",
      user_id: DEV_USER_ID,
      title: "Weekly sprint sync",
      description: "Review upcoming milestones and blockers.",
      date_time: isoTimeOffset(-24),
      venue: "Room B",
      priority: "Medium",
      is_completed: true,
      is_deleted: false,
      invite: [],
    },
  ],
  notes: [
    {
      id: "note-1",
      user_id: DEV_USER_ID,
      title: "Local Dev Testing Checklist",
      text_data: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "You are signed in via local dev mode (admin / admin). Changes are saved in browser localStorage.",
              },
            ],
          },
        ],
      },
      updated_at: isoTimeOffset(-1),
      is_deleted: false,
    },
  ],
  timer: [
    {
      id: "timer-1",
      user_id: DEV_USER_ID,
      name: "Deep Work",
      total: "00:25:00",
      used: "00:05:00",
    },
    {
      id: "timer-2",
      user_id: DEV_USER_ID,
      name: "Code Review",
      total: "00:15:00",
      used: "00:00:00",
    },
  ],
  chat: [
    {
      id: "chat-1",
      created_by: DEV_USER_ID,
      reciever: "00000000-0000-0000-0000-000000000002",
      status: "friends",
      created_at: isoTimeOffset(-48),
    },
    {
      id: "chat-2",
      created_by: "00000000-0000-0000-0000-000000000003",
      reciever: DEV_USER_ID,
      status: "pending",
      created_at: isoTimeOffset(-5),
    },
  ],
  messages: [
    {
      id: "msg-1",
      chat_id: "chat-1",
      sender_id: "00000000-0000-0000-0000-000000000002",
      content: {
        text: "Hey! Try sending a multi-line message (Shift+Enter), inline `code`, or a link like https://nextjs.org to verify wrapping.",
      },
      type: "text",
      created_at: isoTimeOffset(-3),
      edited_at: null,
    },
    {
      id: "msg-2",
      chat_id: "chat-1",
      sender_id: DEV_USER_ID,
      content: { text: "Looks clean! Checking mobile layout and scroll behavior next." },
      type: "text",
      created_at: isoTimeOffset(-2),
      edited_at: null,
    },
  ],
});

let memoryDb: Record<string, Row[]> | null = null;
const listeners = new Map<string, Set<{ table: string; filter?: string; cb: Listener }>>();

const getDb = (): Record<string, Row[]> => {
  if (memoryDb) return memoryDb;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        memoryDb = JSON.parse(raw) as Record<string, Row[]>;
        return memoryDb;
      }
    } catch {
      // Fallback to fresh seed if localStorage is unavailable or corrupt.
    }
  }
  memoryDb = buildSeedData();
  persistDb();
  return memoryDb;
};

const persistDb = () => {
  if (typeof window === "undefined" || !memoryDb) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb));
  } catch {
    // Ignore storage quota errors in dev mode.
  }
};

const matchesSimpleCondition = (row: Row, expr: string): boolean => {
  const parts = expr.split(".");
  if (parts.length < 3) return true;
  const col = parts[0];
  const op = parts[1];
  const val = parts.slice(2).join(".");
  const rowVal = row[col];
  if (op === "eq") return String(rowVal ?? "") === val;
  if (op === "neq") return String(rowVal ?? "") !== val;
  return true;
};

const matchesOrExpr = (row: Row, orExpr: string): boolean => {
  // Split top-level comma-separated clauses outside parentheses.
  const clauses: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < orExpr.length; i++) {
    if (orExpr[i] === "(") depth++;
    else if (orExpr[i] === ")") depth--;
    else if (orExpr[i] === "," && depth === 0) {
      clauses.push(orExpr.slice(start, i).trim());
      start = i + 1;
    }
  }
  clauses.push(orExpr.slice(start).trim());

  return clauses.some((clause) => {
    if (clause.startsWith("and(") && clause.endsWith(")")) {
      return clause
        .slice(4, -1)
        .split(",")
        .every((part) => matchesSimpleCondition(row, part.trim()));
    }
    return matchesSimpleCondition(row, clause);
  });
};

const emit = (table: string, eventType: "INSERT" | "UPDATE" | "DELETE", nextRow: Row, oldRow: Row) => {
  for (const entries of listeners.values()) {
    for (const entry of entries) {
      if (entry.table !== table) continue;
      if (entry.filter) {
        const match = /^([^=]+)=eq\.(.+)$/.exec(entry.filter);
        if (match) {
          const [, col, val] = match;
          const target = eventType === "DELETE" ? oldRow : nextRow;
          if (String(target[col] ?? "") !== val) continue;
        }
      }
      entry.cb({ eventType, new: nextRow, old: oldRow });
    }
  }
};

const hasDevCookie = (): boolean => {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((part) => part.trim() === `${DEV_SESSION_COOKIE}=1`);
};

const setDevCookie = (active: boolean) => {
  if (typeof document === "undefined") return;
  document.cookie = active
    ? `${DEV_SESSION_COOKIE}=1; path=/; SameSite=Lax`
    : `${DEV_SESSION_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
};

const buildDevUser = () => ({
  id: DEV_USER_ID,
  email: DEV_USER_PROFILE.user_email,
  user_metadata: {
    full_name: DEV_USER_PROFILE.name,
    name: DEV_USER_PROFILE.name,
    avatar_url: DEV_USER_PROFILE.avatar_url,
  },
});

class LocalQueryBuilder {
  private filters: Array<(row: Row) => boolean> = [];
  private orders: Array<{ col: string; ascending: boolean }> = [];
  private limitCount: number | null = null;
  private isSingle = false;
  private mode: "select" | "insert" | "update" | "delete" = "select";
  private payload: Row | Row[] | null = null;

  constructor(private table: string) {}

  select() {
    if (this.mode !== "insert" && this.mode !== "update" && this.mode !== "delete") {
      this.mode = "select";
    }
    return this;
  }

  insert(values: Row | Row[]) {
    this.mode = "insert";
    this.payload = values;
    return this;
  }

  update(values: Row) {
    this.mode = "update";
    this.payload = values;
    return this;
  }

  delete() {
    this.mode = "delete";
    return this;
  }

  eq(col: string, val: unknown) {
    this.filters.push((row) => String(row[col] ?? "") === String(val ?? ""));
    return this;
  }

  neq(col: string, val: unknown) {
    this.filters.push((row) => String(row[col] ?? "") !== String(val ?? ""));
    return this;
  }

  ilike(col: string, pattern: string) {
    const clean = pattern.replace(/%/g, "").toLowerCase();
    this.filters.push((row) => String(row[col] ?? "").toLowerCase().includes(clean));
    return this;
  }

  in(col: string, vals: unknown[]) {
    const set = new Set(vals.map((v) => String(v)));
    this.filters.push((row) => set.has(String(row[col] ?? "")));
    return this;
  }

  or(expr: string) {
    this.filters.push((row) => matchesOrExpr(row, expr));
    return this;
  }

  order(col: string, opts?: { ascending?: boolean }) {
    this.orders.push({ col, ascending: opts?.ascending ?? true });
    return this;
  }

  limit(n: number) {
    this.limitCount = n;
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  private execute() {
    const db = getDb();
    if (!db[this.table]) db[this.table] = [];
    const rows = db[this.table];

    if (this.mode === "insert") {
      const list = Array.isArray(this.payload)
        ? this.payload
        : this.payload
        ? [this.payload]
        : [];
      const inserted: Row[] = list.map((item) => {
        const normalized: Row = {
          id:
            typeof item.id === "string"
              ? item.id
              : `${this.table}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          created_at: item.created_at ?? new Date().toISOString(),
          is_deleted: item.is_deleted ?? false,
          is_completed: item.is_completed ?? false,
          ...item,
        };
        if (normalized.start_date instanceof Date) {
          normalized.start_date = normalized.start_date.toISOString().slice(0, 10);
        }
        if (normalized.end_date instanceof Date) {
          normalized.end_date = normalized.end_date.toISOString().slice(0, 10);
        }
        if (normalized.date_time instanceof Date) {
          normalized.date_time = normalized.date_time.toISOString();
        }
        rows.push(normalized);
        emit(this.table, "INSERT", normalized, {});
        return normalized;
      });
      persistDb();
      return this.isSingle
        ? { data: inserted[0] ?? null, error: null }
        : { data: inserted, error: null };
    }

    const matches = (row: Row) => this.filters.every((fn) => fn(row));

    if (this.mode === "update") {
      const patch = (this.payload ?? {}) as Row;
      const updated: Row[] = [];
      for (let i = 0; i < rows.length; i++) {
        if (!matches(rows[i])) continue;
        const oldRow = { ...rows[i] };
        const cleanPatch: Row = { ...patch };
        if (cleanPatch.start_date instanceof Date) {
          cleanPatch.start_date = cleanPatch.start_date.toISOString().slice(0, 10);
        }
        if (cleanPatch.end_date instanceof Date) {
          cleanPatch.end_date = cleanPatch.end_date.toISOString().slice(0, 10);
        }
        if (cleanPatch.date_time instanceof Date) {
          cleanPatch.date_time = cleanPatch.date_time.toISOString();
        }
        rows[i] = { ...rows[i], ...cleanPatch };
        updated.push(rows[i]);
        emit(this.table, "UPDATE", rows[i], oldRow);
      }
      persistDb();
      return this.isSingle
        ? { data: updated[0] ?? null, error: null }
        : { data: updated, error: null };
    }

    if (this.mode === "delete") {
      const removed: Row[] = [];
      db[this.table] = rows.filter((row) => {
        if (matches(row)) {
          removed.push(row);
          emit(this.table, "DELETE", {}, row);
          return false;
        }
        return true;
      });
      persistDb();
      return { data: removed, error: null };
    }

    let result = rows.filter(matches);
    for (const o of [...this.orders].reverse()) {
      result = [...result].sort((a, b) => {
        const av = a[o.col] ?? "";
        const bv = b[o.col] ?? "";
        const cmp = String(av).localeCompare(String(bv));
        return o.ascending ? cmp : -cmp;
      });
    }
    if (this.limitCount !== null) {
      result = result.slice(0, this.limitCount);
    }

    if (this.isSingle) {
      if (result.length === 0) {
        return { data: null, error: { code: "PGRST116", message: "No rows found" } };
      }
      return { data: result[0], error: null };
    }
    return { data: result, error: null };
  }

  then<TResult1 = unknown, TResult2 = never>(
    onfulfilled?: ((value: { data: unknown; error: { code?: string; message: string } | null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ) {
    return Promise.resolve(this.execute()).then(onfulfilled, onrejected);
  }
}

let cachedClient: SupabaseClient | null = null;

export function createLocalDevClient(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const client = {
    auth: {
      async getUser() {
        const user = hasDevCookie() ? buildDevUser() : null;
        return { data: { user }, error: null };
      },
      async getSession() {
        const session = hasDevCookie() ? { user: buildDevUser(), access_token: "local-dev-token" } : null;
        return { data: { session }, error: null };
      },
      async signInWithPassword({ email, password }: { email: string; password: string }) {
        if (email.trim() === "admin" && password === "admin") {
          setDevCookie(true);
          return { data: { user: buildDevUser() }, error: null };
        }
        return {
          data: { user: null },
          error: {
            message:
              'Local dev mode is active (.env missing). Use email "admin" and password "admin".',
          },
        };
      },
      async signInWithOAuth({ provider }: { provider: string }) {
        return {
          data: { url: null, provider },
          error: {
            message: `${provider} OAuth needs NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY in .env. Use admin / admin for local testing.`,
          },
        };
      },
      async signUp() {
        return {
          data: { user: null },
          error: {
            message:
              'Sign up requires Supabase credentials in .env. Sign in with "admin" / "admin" on the login page for local testing.',
          },
        };
      },
      async signOut() {
        setDevCookie(false);
        return { error: null };
      },
      async resetPasswordForEmail() {
        return {
          data: null,
          error: {
            message: "Password reset requires Supabase credentials in .env.",
          },
        };
      },
      async updateUser() {
        return {
          data: { user: hasDevCookie() ? buildDevUser() : null },
          error: {
            message: "Password update requires Supabase credentials in .env.",
          },
        };
      },
    },
    from(table: string) {
      return new LocalQueryBuilder(table);
    },
    channel(name: string) {
      const entryList: Array<{ table: string; filter?: string; cb: Listener }> = [];
      listeners.set(name, new Set());
      const ch = {
        __name: name,
        on(
          _type: string,
          config: { table: string; filter?: string; event?: string },
          cb: Listener
        ) {
          entryList.push({ table: config.table, filter: config.filter, cb });
          return ch;
        },
        subscribe() {
          const set = listeners.get(name) ?? new Set();
          for (const e of entryList) set.add(e);
          listeners.set(name, set);
          return ch;
        },
      };
      return ch;
    },
    removeChannel(ch: { __name?: string }) {
      if (ch?.__name) listeners.delete(ch.__name);
      return Promise.resolve("ok");
    },
    functions: {
      async invoke(name: string) {
        return {
          data: null,
          error: {
            message: `Edge function "${name}" is unavailable in local dev mode.`,
          },
        };
      },
    },
  };

  cachedClient = client as unknown as SupabaseClient;
  return cachedClient;
}
