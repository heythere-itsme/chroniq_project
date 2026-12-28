"use client";

import type { taskType } from "@/index";
import Image from "next/image";
import React, { useState } from "react";
import { getUserInitials, isValidImageUrl } from "./gantt-utils";

type Assignee = taskType["assign_to"][number];

export const TaskAssigneeAvatar = ({
  assignees,
  size = 22,
}: {
  assignees?: taskType["assign_to"] | null;
  size?: number;
}) => {
  if (!Array.isArray(assignees) || assignees.length === 0) return null;

  const visible = assignees.slice(0, 2);
  const extra = assignees.length - visible.length;

  return (
    <div className="inline-flex items-center -space-x-1.5 shrink-0">
      {visible.map((user) => (
        <SingleAvatar key={user.id} user={user} size={size} />
      ))}
      {extra > 0 && (
        <span
          style={{ width: size, height: size }}
          className="inline-flex items-center justify-center rounded-full bg-primary-light border border-Secondary text-[9px] font-semibold text-text-secondary shrink-0"
          title={`${extra} more assignee${extra === 1 ? "" : "s"}`}
        >
          +{extra}
        </span>
      )}
    </div>
  );
};

const SingleAvatar = ({ user, size }: { user: Assignee; size: number }) => {
  const [failed, setFailed] = useState(false);
  const canShowImg = isValidImageUrl(user.avatar_url) && !failed;

  return (
    <span
      style={{ width: size, height: size }}
      title={user.user_name || "Assignee"}
      className="inline-flex items-center justify-center rounded-full bg-primary-light border border-Secondary overflow-hidden shrink-0"
    >
      {canShowImg ? (
        <Image
          src={user.avatar_url}
          width={size}
          height={size}
          alt={user.user_name || "Assignee"}
          onError={() => setFailed(true)}
          className="rounded-full object-cover w-full h-full"
        />
      ) : (
        <span className="text-[9px] font-semibold text-text-primary leading-none">
          {getUserInitials(user.user_name)}
        </span>
      )}
    </span>
  );
};
