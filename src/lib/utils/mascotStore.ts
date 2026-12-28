import { create } from "zustand";

export type MascotMood =
  | "idle"
  | "curious"
  | "thinking"
  | "privacy"
  | "peek"
  | "happy"
  | "nod"
  | "empathetic"
  | "focused"
  | "sleepy";

export type MascotEvent =
  | "login:welcome"
  | "login:password"
  | "login:peek"
  | "login:error"
  | "login:success"
  | "nav:timeline"
  | "nav:board"
  | "task:create"
  | "task:complete"
  | "task:complete_all"
  | "task:delete"
  | "gantt:drag_start"
  | "gantt:reschedule"
  | "gantt:resize"
  | "board:move"
  | "search:empty"
  | "chat:thinking"
  | "api:error"
  | "user:idle_long";

export type MascotEventMeta = {
  days?: number;
  status?: string;
  force?: boolean;
};

export type MascotComment = {
  id: number;
  text: string;
  mood: MascotMood;
  event: MascotEvent;
};

type EventConfig = {
  mood: MascotMood;
  priority: 1 | 2 | 3;
  text?: (meta?: MascotEventMeta) => string;
  spark?: boolean;
  ambient?: boolean;
  revertAfterMs?: number;
};

const WELCOME_LINES = [
  "Ready when you are.",
  "Fresh slate. Where should we start?",
];

const EVENT_CONFIG: Record<MascotEvent, EventConfig> = {
  "login:welcome": {
    mood: "happy",
    priority: 2,
    text: () => WELCOME_LINES[Math.floor(Math.random() * WELCOME_LINES.length)],
    revertAfterMs: 4200,
  },
  "login:password": {
    mood: "privacy",
    priority: 2,
    text: () => "Not looking.",
  },
  "login:peek": {
    mood: "peek",
    priority: 2,
    text: () => "Just a quick peek.",
    revertAfterMs: 2600,
  },
  "login:error": {
    mood: "empathetic",
    priority: 3,
    text: () => "That didn't match—worth another try.",
    revertAfterMs: 4500,
  },
  "login:success": {
    mood: "happy",
    priority: 3,
    text: () => "Welcome back.",
    spark: true,
    revertAfterMs: 2500,
  },
  "nav:timeline": {
    mood: "curious",
    priority: 1,
    ambient: true,
    text: () => "Timeline's open. Good place to spot bottlenecks.",
    revertAfterMs: 4200,
  },
  "nav:board": {
    mood: "curious",
    priority: 1,
    ambient: true,
    text: () => "Quiet board. Drop a task in to kick things off.",
    revertAfterMs: 4200,
  },
  "task:create": {
    mood: "nod",
    priority: 2,
    text: () => "Added. One less thing to remember.",
    spark: true,
    revertAfterMs: 3600,
  },
  "task:complete": {
    mood: "happy",
    priority: 2,
    text: () => "Checked off. Nice momentum.",
    spark: true,
    revertAfterMs: 3800,
  },
  "task:complete_all": {
    mood: "happy",
    priority: 3,
    text: () => "All clear for now. Enjoy the quiet.",
    spark: true,
    revertAfterMs: 4800,
  },
  "task:delete": {
    mood: "idle",
    priority: 2,
    text: () => "Cleared out. You can always add it back.",
    revertAfterMs: 3600,
  },
  "gantt:drag_start": {
    mood: "focused",
    priority: 1,
  },
  "gantt:reschedule": {
    mood: "nod",
    priority: 2,
    text: () => "Shifted smoothly—dates updated.",
    revertAfterMs: 3500,
  },
  "gantt:resize": {
    mood: "nod",
    priority: 2,
    text: (meta) =>
      meta?.days ? `Adjusted duration to ${meta.days}d.` : "Duration updated.",
    revertAfterMs: 3500,
  },
  "board:move": {
    mood: "nod",
    priority: 2,
    text: (meta) => (meta?.status ? `Moved to ${meta.status}.` : "Status updated."),
    revertAfterMs: 3500,
  },
  "search:empty": {
    mood: "curious",
    priority: 1,
    ambient: true,
    text: () => "No matches for that one.",
    revertAfterMs: 3600,
  },
  "chat:thinking": {
    mood: "thinking",
    priority: 2,
    text: () => "Working on that…",
  },
  "api:error": {
    mood: "empathetic",
    priority: 3,
    text: () => "Lost connection there. Want to retry?",
    revertAfterMs: 5000,
  },
  "user:idle_long": {
    mood: "sleepy",
    priority: 1,
    ambient: true,
    text: () => "Taking a breather? I'll keep watch.",
  },
};

const PREFS_STORAGE_KEY = "chroniq:mascot-prefs";
const AMBIENT_COOLDOWN_MS = 10_000;
const DEDUPE_COOLDOWN_MS = 8_000;

let revertTimer: ReturnType<typeof setTimeout> | null = null;
let commentSeq = 0;

function savePrefs(minimized: boolean, muted: boolean) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      PREFS_STORAGE_KEY,
      JSON.stringify({ minimized, muted })
    );
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export type MascotState = {
  mood: MascotMood;
  comment: MascotComment | null;
  sparkKey: number;
  minimized: boolean;
  muted: boolean;
  hydrated: boolean;
  lastEvent: MascotEvent | null;
  lastEventAt: number;
  lastAmbientAt: number;
  lastPriority: number;
  lookTarget: { x: number; y: number } | null;
  emit: (event: MascotEvent, meta?: MascotEventMeta) => void;
  setMood: (mood: MascotMood, revertAfterMs?: number) => void;
  setLookTarget: (target: { x: number; y: number } | null) => void;
  clearComment: () => void;
  toggleMinimized: () => void;
  toggleMuted: () => void;
  hydratePrefs: () => void;
};

export const useMascotStore = create<MascotState>((set, get) => ({
  mood: "idle",
  comment: null,
  sparkKey: 0,
  minimized: false,
  muted: false,
  hydrated: false,
  lastEvent: null,
  lastEventAt: 0,
  lastAmbientAt: 0,
  lastPriority: 0,
  lookTarget: null,

  hydratePrefs: () => {
    if (typeof window === "undefined" || get().hydrated) return;
    try {
      const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          minimized?: boolean;
          muted?: boolean;
        };
        set({
          minimized: Boolean(parsed.minimized),
          muted: Boolean(parsed.muted),
          hydrated: true,
        });
        return;
      }
    } catch {
      // Ignore malformed prefs
    }
    set({ hydrated: true });
  },

  setMood: (mood, revertAfterMs) => {
    if (revertTimer) {
      clearTimeout(revertTimer);
      revertTimer = null;
    }
    set({ mood });
    if (revertAfterMs && revertAfterMs > 0) {
      revertTimer = setTimeout(() => {
        set({ mood: "idle" });
        revertTimer = null;
      }, revertAfterMs);
    }
  },

  setLookTarget: (target) => set({ lookTarget: target }),

  clearComment: () => set({ comment: null }),

  toggleMinimized: () => {
    const next = !get().minimized;
    savePrefs(next, get().muted);
    set({ minimized: next, ...(next ? { comment: null } : {}) });
  },

  toggleMuted: () => {
    const next = !get().muted;
    savePrefs(get().minimized, next);
    set({ muted: next, ...(next ? { comment: null } : {}) });
  },

  emit: (event, meta) => {
    const cfg = EVENT_CONFIG[event];
    const state = get();
    const now = Date.now();
    const force = Boolean(meta?.force);

    // Pose-only updates (like dragging) skip comment cooldown spam
    if (!cfg.text) {
      set({ mood: cfg.mood, lastEvent: event, lastEventAt: now });
      return;
    }

    if (!force && cfg.priority < 3) {
      if (cfg.ambient && now - state.lastAmbientAt < AMBIENT_COOLDOWN_MS) {
        return;
      }
      if (
        state.lastEvent === event &&
        event !== "login:password" &&
        event !== "login:peek" &&
        event !== "task:create" &&
        event !== "task:complete" &&
        now - state.lastEventAt < DEDUPE_COOLDOWN_MS
      ) {
        return;
      }
      if (
        state.lastPriority === 3 &&
        now - state.lastEventAt < 4000 &&
        cfg.priority < 2
      ) {
        return;
      }
    }

    if (revertTimer) {
      clearTimeout(revertTimer);
      revertTimer = null;
    }

    const text = cfg.text(meta);
    commentSeq += 1;
    const nextComment: MascotComment | null = state.muted
      ? null
      : { id: commentSeq, text, mood: cfg.mood, event };

    set({
      mood: cfg.mood,
      comment: nextComment,
      sparkKey: cfg.spark ? state.sparkKey + 1 : state.sparkKey,
      lastEvent: event,
      lastEventAt: now,
      lastAmbientAt: cfg.ambient ? now : state.lastAmbientAt,
      lastPriority: cfg.priority,
    });

    if (cfg.revertAfterMs && cfg.revertAfterMs > 0) {
      revertTimer = setTimeout(() => {
        set((prev) => ({
          mood: prev.lastEvent === event ? "idle" : prev.mood,
        }));
        revertTimer = null;
      }, cfg.revertAfterMs);
    }
  },
}));

export const emitMascot = (event: MascotEvent, meta?: MascotEventMeta) => {
  useMascotStore.getState().emit(event, meta);
};

export const useMascot = () => {
  const mood = useMascotStore((s) => s.mood);
  const comment = useMascotStore((s) => s.comment);
  const sparkKey = useMascotStore((s) => s.sparkKey);
  const minimized = useMascotStore((s) => s.minimized);
  const muted = useMascotStore((s) => s.muted);
  const lookTarget = useMascotStore((s) => s.lookTarget);
  const emit = useMascotStore((s) => s.emit);
  const setMood = useMascotStore((s) => s.setMood);
  const setLookTarget = useMascotStore((s) => s.setLookTarget);
  const clearComment = useMascotStore((s) => s.clearComment);
  const toggleMinimized = useMascotStore((s) => s.toggleMinimized);
  const toggleMuted = useMascotStore((s) => s.toggleMuted);
  const hydratePrefs = useMascotStore((s) => s.hydratePrefs);

  return {
    mood,
    comment,
    sparkKey,
    minimized,
    muted,
    lookTarget,
    emit,
    setMood,
    setLookTarget,
    clearComment,
    toggleMinimized,
    toggleMuted,
    hydratePrefs,
  };
};
