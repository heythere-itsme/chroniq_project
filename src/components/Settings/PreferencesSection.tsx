"use client";

import { Switch } from "@/components/ui/switch";
import { useMascot } from "@/lib/utils/mascotStore";
import { Bell, Sparkles } from "lucide-react";
import React, { useEffect } from "react";

export function PreferencesSection() {
  const { minimized, muted, toggleMinimized, toggleMuted, hydratePrefs } =
    useMascot();

  useEffect(() => {
    hydratePrefs();
  }, [hydratePrefs]);

  return (
    <section className="space-y-2.5" aria-labelledby="settings-prefs-heading">
      <h3
        id="settings-prefs-heading"
        className="text-xs font-semibold uppercase tracking-wider text-text-secondary px-1"
      >
        Preferences
      </h3>

      <div className="rounded-[12px] border border-white/10 bg-Secondary divide-y divide-white/[0.06]">
        <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-white/10 bg-primary-light text-Selected">
              <Sparkles className="size-4 shrink-0" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text-primary">
                Desk-buddy companion
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Display the subtle animated companion in the workspace corner.
              </p>
            </div>
          </div>
          <Switch
            checked={!minimized}
            onCheckedChange={toggleMinimized}
            aria-label="Toggle desk-buddy companion"
            className="shrink-0 data-[state=checked]:bg-Selected"
          />
        </div>

        <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-white/10 bg-primary-light text-text-secondary">
              <Bell className="size-4 shrink-0" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text-primary">
                Companion notes
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Show brief contextual notes after task updates or empty views.
              </p>
            </div>
          </div>
          <Switch
            checked={!muted}
            disabled={minimized}
            onCheckedChange={toggleMuted}
            aria-label="Toggle companion contextual notes"
            className="shrink-0 data-[state=checked]:bg-Selected disabled:opacity-40"
          />
        </div>
      </div>
    </section>
  );
}
