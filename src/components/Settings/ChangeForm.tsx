"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { isUsernameTaken } from "@/lib/utils/UsernameCheck";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ProfileAvatar } from "./ProfileAvatar";

const avatarSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (!value || value.startsWith("/")) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Enter a valid http(s) URL or leave empty for initials" }
  );

const formSchema = z.object({
  avatar_url: avatarSchema,
  user_name: z.string().trim().min(3, "Username must be at least 3 characters"),
  name: z.string().trim().min(1, "Display name is required"),
});

type FormValues = z.infer<typeof formSchema>;

type Props = {
  data: {
    id: string;
    avatar_url: string;
    user_name: string;
    name: string;
  };
};

const ChangeUserDetails = ({ data }: Props) => {
  const router = useRouter();
  const [checkingUsername, setCheckingUsername] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    getValues,
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      avatar_url: "",
      user_name: "",
      name: "",
    },
  });

  useEffect(() => {
    if (data) {
      reset({
        avatar_url: data.avatar_url || "",
        user_name: data.user_name || "",
        name: data.name || "",
      });
    }
  }, [data, reset]);

  const handleCheck = async () => {
    const username = getValues("user_name").trim();
    if (username.length < 3) {
      toast.warning("Enter at least 3 characters to check availability");
      return;
    }
    setCheckingUsername(true);
    try {
      const isTaken = await isUsernameTaken(username, data.id);
      if (isTaken) {
        toast.warning("Username is already taken");
      } else {
        toast.success("Username is available");
      }
    } finally {
      setCheckingUsername(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    const supabase = createClient();
    const isTaken = await isUsernameTaken(values.user_name, data.id);

    if (isTaken) {
      toast.error("Username already taken. Choose another.");
      return;
    }

    const nextAvatar = values.avatar_url || "/chroniq.svg";

    const { error } = await supabase
      .from("user_info")
      .update({
        user_name: values.user_name,
        name: values.name,
        avatar_url: nextAvatar,
      })
      .eq("id", data.id);

    if (error) {
      toast.error(`Failed to update profile: ${error.message}`);
      return;
    }

    toast.success("Profile updated");
    router.refresh();
  };

  const watchedUsername = watch("user_name");
  const watchedName = watch("name");
  const watchedAvatar = watch("avatar_url");

  return (
    <div className="px-4 sm:px-6 pb-8 pt-2 space-y-4">
      <div className="pr-10">
        <h2 className="text-xl font-semibold text-text-primary">Profile Details</h2>
        <p className="text-xs text-text-secondary mt-0.5">
          Update how your name, handle, and avatar appear across ChroniQ.
        </p>
      </div>
      <div className="w-full h-px bg-white/10" />

      <div className="bg-primary-light/60 border border-white/10 p-4 sm:p-5 w-full rounded-[12px] space-y-5">
        <div className="bg-Secondary border border-white/10 w-full flex items-center gap-4 px-4 py-3 rounded-[10px]">
          <ProfileAvatar
            src={watchedAvatar || data.avatar_url}
            name={watchedName || data.name}
            username={watchedUsername || data.user_name}
            size={56}
          />
          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-text-primary truncate">
              {watchedName || "Display Name"}
            </h4>
            <p className="text-xs text-text-secondary font-mono truncate">
              {watchedUsername || data.user_name}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="user_name" className="text-xs font-medium">
              Username
            </Label>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <Input
                id="user_name"
                aria-invalid={Boolean(errors.user_name)}
                aria-describedby={errors.user_name ? "user_name_err" : undefined}
                {...register("user_name")}
                className="flex-1 min-w-[180px] bg-primary-dark border-white/10 font-mono text-sm"
              />
              <Button
                type="button"
                variant="outline"
                disabled={checkingUsername}
                className="inline-flex items-center justify-center gap-1.5 bg-Selected/15 hover:bg-Selected/25 border border-Selected/35 px-3 h-9 rounded-[6px] cursor-pointer text-xs font-medium text-text-primary shrink-0 transition-colors"
                onClick={handleCheck}
              >
                {checkingUsername ? (
                  <Loader2 className="size-3.5 animate-spin shrink-0" />
                ) : (
                  <CircleCheck className="size-3.5 text-Selected shrink-0" />
                )}
                <span>Check</span>
              </Button>
            </div>
            {errors.user_name && (
              <p id="user_name_err" className="text-xs text-alert-accent">
                {errors.user_name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-xs font-medium">
              Display name
            </Label>
            <Input
              id="name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name_err" : undefined}
              {...register("name")}
              className="w-full bg-primary-dark border-white/10"
            />
            {errors.name && (
              <p id="name_err" className="text-xs text-alert-accent">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="avatar_url" className="text-xs font-medium">
              Avatar URL
            </Label>
            <Input
              id="avatar_url"
              placeholder="https://... (leave blank for initials)"
              aria-invalid={Boolean(errors.avatar_url)}
              aria-describedby={errors.avatar_url ? "avatar_url_err" : undefined}
              {...register("avatar_url")}
              className="w-full bg-primary-dark border-white/10"
            />
            {errors.avatar_url && (
              <p id="avatar_url_err" className="text-xs text-alert-accent">
                {errors.avatar_url.message}
              </p>
            )}
          </div>

          <div className="pt-1 flex items-center justify-end">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-4 bg-Selected text-black hover:bg-Selected/90 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              {isSubmitting && <Loader2 className="size-3.5 animate-spin shrink-0" />}
              <span>{isSubmitting ? "Saving…" : "Save changes"}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangeUserDetails;
