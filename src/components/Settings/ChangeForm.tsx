"use client";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CircleCheck } from "lucide-react";
import { isUsernameTaken } from "@/lib/utils/UsernameCheck";
import { toast } from "sonner";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

const formSchema = z.object({
  avatar_url: z.string().url("Must be a valid URL"),
  user_name: z.string().min(3, "At least 3 characters"),
  name: z.string().min(1, "Name is required"),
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
    const username = getValues("user_name");
    console.log(data.id);
    const isTaken = await isUsernameTaken(username, data.id);

    if (isTaken) {
      toast.warning("Username Taken");
    } else {
      toast.success("Good to go");
    }
  };

  const onSubmit = async (values: FormValues) => {
    const supabase = createClient();
    const isTaken = await isUsernameTaken(values.user_name, data.id);

    if (isTaken) {
      toast.error("Username already taken. Choose another");
      return;
    }

    const {error} = await supabase.from("user_info").update({
        user_name: values.user_name,
        name: values.name,
        avatar_url: values.avatar_url
    }).eq("id", data.id)

    if (error) {
      toast.error(`Failed to update profile: ${error.message}`);
      return;
    }
    toast.success("Data Updated")
    
  };

  const watchedUsername = watch("user_name");
  const watchedName = watch("name");
  const watchedAvatar = watch("avatar_url");

  const isValidImageUrl = (value: string) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  };
  const previewAvatar = isValidImageUrl(watchedAvatar)
    ? watchedAvatar
    : data.avatar_url;

  return (
    <div className="px-4 sm:px-6 pb-8 pt-2 space-y-4">
      <h2 className="font-bold pr-10">Change User Details</h2>
      <div className="w-full h-px bg-white/15" />
      <div className="bg-Secondary border border-white/10 p-4 sm:p-5 w-full rounded-[10px] space-y-5">
        <div className="bg-primary-light border border-white/10 w-full flex items-center gap-4 px-4 py-3 rounded-[12px]">
          <Image
            src={previewAvatar}
            width={64}
            height={64}
            className="rounded-xl size-16 object-cover shrink-0"
            alt="preview"
          />
          <div className="min-w-0 flex-1">
            <h4 className="font-semibold truncate">{watchedName || "Name"}</h4>
            <p className="text-sm text-text-secondary truncate">@{watchedUsername || data.user_name}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="user_name" className="font-semibold">
              Username
            </Label>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <Input id="user_name" {...register("user_name")} className="flex-1 min-w-[180px]" />
              <button
                type="button"
                className="inline-flex items-center justify-center gap-1.5 bg-Selected/20 hover:bg-Selected/35 border border-Selected/40 px-3 h-9 rounded-[6px] cursor-pointer text-sm font-medium shrink-0 transition-colors"
                onClick={handleCheck}
              >
                <span>Check</span>
                <CircleCheck className="size-4 shrink-0" />
              </button>
            </div>
            {errors.user_name && (
              <p className="!text-alert-accent text-xs">
                {errors.user_name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name" className="font-semibold">
              Name
            </Label>
            <Input id="name" {...register("name")} className="w-full" />
            {errors.name && (
              <p className="!text-alert-accent text-xs">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="avatar_url" className="font-semibold">
              Avatar URL
            </Label>
            <Input id="avatar_url" {...register("avatar_url")} className="w-full" />
            {errors.avatar_url && (
              <p className="!text-alert-accent text-xs">
                {errors.avatar_url.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-Selected text-black hover:bg-Selected/90 font-semibold cursor-pointer"
          >
            {isSubmitting ? "Updating..." : "Update Profile"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ChangeUserDetails;
