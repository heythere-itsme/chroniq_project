"use client";

import type { UserProfile } from "@/index";
import React from "react";
import { Button } from "../ui/button";

/**
 * Self-serve account deletion depends on a Supabase Edge Function ("delete_user")
 * that is not included/deployed in this repository. Keep the control honestly disabled
 * rather than simulating a destructive action or showing a debug label.
 */
const ButtonDialog = ({ data }: { data: UserProfile | null }) => {
  void data;
  return (
    <Button
      type="button"
      variant="outline"
      disabled
      aria-disabled="true"
      title="Account deletion is not enabled yet"
      className="h-9 px-4 w-full sm:w-auto border-alert-accent/30 bg-transparent text-xs font-medium text-alert-accent/70 cursor-not-allowed shrink-0 whitespace-nowrap disabled:opacity-60"
    >
      Delete account
    </Button>
  );
};

export default ButtonDialog;
