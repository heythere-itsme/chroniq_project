import { LockKeyhole, UserRoundCog, UserRoundX } from "lucide-react";
import React, { Suspense } from "react";
import { Skeleton } from "../ui/skeleton";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import { PreferencesSection } from "./PreferencesSection";
import SettingDialog from "./SettingDialog";
import SettingPop from "./SettingPop";

const SettingRowFallback = () => (
  <div
    aria-hidden="true"
    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5"
  >
    <div className="flex items-start gap-3 min-w-0 flex-1">
      <Skeleton width={36} height={36} rounded="bar" />
      <div className="flex-1 min-w-0 space-y-2">
        <Skeleton height={14} width="32%" />
        <Skeleton height={12} width="64%" />
      </div>
    </div>
    <Skeleton width={116} height={36} rounded="bar" />
  </div>
);

const SettingCont = () => {
  return (
    <div className="space-y-6">
      {/* Account & Profile */}
      <section className="space-y-2.5" aria-labelledby="settings-account-heading">
        <h3
          id="settings-account-heading"
          className="text-xs font-semibold uppercase tracking-wider text-text-secondary px-1"
        >
          Account &amp; Profile
        </h3>
        <div className="rounded-[12px] border border-white/10 bg-Secondary">
          <Suspense fallback={<SettingRowFallback />}>
            <SettingPop
              title="Profile Details"
              description="Update your display name, username, and avatar."
              icon={UserRoundCog}
            />
          </Suspense>
        </div>
      </section>

      {/* Security */}
      <section className="space-y-2.5" aria-labelledby="settings-security-heading">
        <h3
          id="settings-security-heading"
          className="text-xs font-semibold uppercase tracking-wider text-text-secondary px-1"
        >
          Security
        </h3>
        <div className="rounded-[12px] border border-white/10 bg-Secondary">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-white/10 bg-primary-light text-text-primary">
                <LockKeyhole className="size-4 shrink-0" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-primary">
                  Password
                </p>
                <p className="text-xs text-text-secondary mt-0.5">
                  Keep your account secure with a strong, unique password.
                </p>
              </div>
            </div>
            <ChangePasswordDialog />
          </div>
        </div>
      </section>

      {/* Preferences (real persisted state) */}
      <PreferencesSection />

      {/* Danger Zone (isolated at bottom) */}
      <section className="space-y-2.5 pt-2" aria-labelledby="settings-danger-heading">
        <h3
          id="settings-danger-heading"
          className="text-xs font-semibold uppercase tracking-wider text-alert-accent px-1"
        >
          Danger Zone
        </h3>
        <div className="rounded-[12px] border border-alert-accent/25 bg-alert-accent/[0.04]">
          <Suspense fallback={<SettingRowFallback />}>
            <SettingDialog
              title="Delete Account"
              description="Permanently remove your account and associated workspace data. This action cannot be undone."
              icon={UserRoundX}
            />
          </Suspense>
        </div>
      </section>
    </div>
  );
};

export default SettingCont;
