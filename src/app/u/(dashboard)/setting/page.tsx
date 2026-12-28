import SettingCont from "@/components/Settings/SettingCont";
import UserSection from "@/components/Settings/UserSection";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import React, { Suspense } from "react";

const SettingsPage = () => {
  return (
    <div className="w-full min-w-0 px-4 sm:px-6 pb-14">
      <div className="max-w-3xl mx-auto pt-3 space-y-6">
        {/* Page Header */}
        <header className="space-y-2">
          <Link
            href="/u/home"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected rounded-[4px]"
          >
            <ArrowLeft className="size-3.5 shrink-0" />
            <span>Back to workspace</span>
          </Link>
          <div>
            <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-text-primary leading-tight">
              Profile Settings
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Manage your account details, security, and preferences.
            </p>
          </div>
        </header>

        {/* Account Overview Card */}
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="rounded-[12px] border border-white/10 bg-Secondary p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <Skeleton width={64} height={64} rounded="circle" />
                <div className="flex-1 min-w-0 space-y-2">
                  <Skeleton height={20} width="45%" />
                  <Skeleton height={14} width="60%" />
                  <Skeleton height={12} width="32%" />
                </div>
              </div>
              <Skeleton width={132} height={32} rounded="bar" />
            </div>
          }
        >
          <UserSection />
        </Suspense>

        {/* Settings Sections */}
        <SettingCont />
      </div>
    </div>
  );
};

export default SettingsPage;
