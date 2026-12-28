import { getUserDetails } from "@/lib/(fetchings)/fetch";
import { CalendarDays } from "lucide-react";
import React from "react";
import { CopyIdButton } from "./CopyIdButton";
import { ProfileAvatar } from "./ProfileAvatar";

const UserSection = async () => {
  const userData = await getUserDetails();

  if (!userData) {
    return (
      <div className="rounded-[12px] border border-white/10 bg-Secondary p-5 sm:p-6">
        <p className="text-sm font-medium text-text-primary">
          User profile unavailable
        </p>
        <p className="text-xs text-text-secondary mt-1">
          Sign in again or refresh the page to load your account details.
        </p>
      </div>
    );
  }

  const memberSince = userData.createdAt
    ? new Date(userData.createdAt).toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <section
      aria-label="Account overview"
      className="rounded-[12px] border border-white/10 bg-Secondary p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <ProfileAvatar
            src={userData.avatar_url}
            name={userData.name}
            username={userData.user_name}
            size={64}
          />
          <div className="min-w-0 space-y-0.5">
            <h3 className="text-lg sm:text-xl font-semibold text-text-primary truncate leading-snug">
              {userData.name || userData.user_name}
            </h3>
            {userData.user_email && (
              <p className="text-sm text-text-secondary truncate">
                {userData.user_email}
              </p>
            )}
            {memberSince && (
              <p className="inline-flex items-center gap-1.5 text-xs text-text-secondary/85 pt-0.5">
                <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Member since {memberSince}</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex sm:flex-col items-start sm:items-end gap-2 shrink-0">
          <CopyIdButton value={userData.user_name} label="ID" />
        </div>
      </div>
    </section>
  );
};

export default UserSection;
