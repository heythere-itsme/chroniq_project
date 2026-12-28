"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const passwordSchema = z
  .object({
    new_password: z.string().min(6, "Password must be at least 6 characters"),
    confirm_password: z.string().min(1, "Please confirm your new password"),
  })
  .refine((vals) => vals.new_password === vals.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export function ChangePasswordDialog() {
  const [open, setOpen] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      new_password: "",
      confirm_password: "",
    },
  });

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      reset();
      setServerError(null);
      setShowNew(false);
      setShowConfirm(false);
    }
  };

  const onSubmit = async (values: PasswordFormValues) => {
    setServerError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      password: values.new_password,
    });

    if (error) {
      setServerError(error.message || "Unable to update password.");
      return;
    }

    toast.success("Password updated successfully");
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-9 px-4 w-full sm:w-auto border-white/10 bg-button-prim hover:bg-button-hover text-xs font-medium text-text-primary cursor-pointer shrink-0 whitespace-nowrap"
        >
          Change password
        </Button>
      </DialogTrigger>

      <DialogContent className="bg-Secondary border border-white/10 sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <KeyRound className="size-4 text-Selected shrink-0" />
            <span>Change Password</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-text-secondary">
            Choose a strong password of at least 6 characters for your account.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1">
          {serverError && (
            <div
              role="alert"
              className="rounded-[8px] border border-alert-accent/35 bg-alert-accent/10 px-3 py-2 text-xs text-alert-accent"
            >
              {serverError}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="new_password" className="text-xs font-medium">
              New password
            </Label>
            <div className="relative flex items-center">
              <Input
                id="new_password"
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.new_password)}
                aria-describedby={errors.new_password ? "new_password_err" : undefined}
                {...register("new_password")}
                className="pr-10 bg-primary-dark border-white/10"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? "Hide new password" : "Show new password"}
                className="absolute right-2.5 rounded-[4px] p-1 text-text-secondary hover:text-text-primary cursor-pointer"
              >
                {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {errors.new_password && (
              <p id="new_password_err" className="text-xs text-alert-accent">
                {errors.new_password.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirm_password" className="text-xs font-medium">
              Confirm new password
            </Label>
            <div className="relative flex items-center">
              <Input
                id="confirm_password"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirm_password)}
                aria-describedby={
                  errors.confirm_password ? "confirm_password_err" : undefined
                }
                {...register("confirm_password")}
                className="pr-10 bg-primary-dark border-white/10"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-2.5 rounded-[4px] p-1 text-text-secondary hover:text-text-primary cursor-pointer"
              >
                {showConfirm ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {errors.confirm_password && (
              <p id="confirm_password_err" className="text-xs text-alert-accent">
                {errors.confirm_password.message}
              </p>
            )}
          </div>

          <div className="text-xs text-text-secondary">
            Prefer email verification?{" "}
            <Link
              href="/passwordreset"
              className="text-Selected hover:underline font-medium"
            >
              Send a reset link
            </Link>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="h-9 px-4 border-white/10 bg-transparent hover:bg-primary-light text-xs cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-4 bg-Selected hover:bg-Selected/90 !text-black text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
              <span>{isSubmitting ? "Updating…" : "Update password"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
