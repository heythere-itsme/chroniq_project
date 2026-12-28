import { getUserDetails } from "@/lib/(fetchings)/fetch";
import type { LucideIcon } from "lucide-react";
import React from "react";
import ButtonDialog from "./ButtonDialog";

const SettingDialog = async ({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) => {
  const user = await getUserDetails();

  return (
    <div className="p-4 sm:p-5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-alert-accent/30 bg-alert-accent/10 text-alert-accent">
            <Icon className="size-4 shrink-0" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-text-primary">{title}</p>
              <span className="inline-flex items-center rounded-full border border-white/10 bg-primary-light px-2 py-0.5 text-[10px] font-medium text-text-secondary leading-none">
                Unavailable
              </span>
            </div>
            <p className="text-xs text-text-secondary mt-0.5">{description}</p>
          </div>
        </div>
        <ButtonDialog data={user} />
      </div>
      <p className="text-[11px] text-text-secondary/90 sm:pl-12">
        Self-serve account deletion isn&apos;t enabled yet because the{" "}
        <code className="font-mono text-text-primary/80">delete_user</code>{" "}
        Supabase Edge Function is not deployed in this workspace.
      </p>
    </div>
  );
};

export default SettingDialog;
