"use client";
import React, { useState } from "react";
import { Form } from "../ui/form";
import FormInput from "../task/form-input";
import Link from "next/link";
import { Button } from "../ui/button";
import { HandleLogInSubmit } from "@/lib/utils/AuthFunction";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { LogInSchema } from "@/lib/utils/FormSchemas";
import { isLocalDevMode } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useMascot } from "@/lib/utils/mascotStore";

const devMode = isLocalDevMode();

const activeLoginSchema = devMode
  ? z.object({
      user_email: z.string().min(1, "Enter email or admin"),
      user_password: z.string().min(1, "Password is required"),
    })
  : LogInSchema;

const LogInFrom = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { emit, setMood, setLookTarget } = useMascot();

  const togglePassword = () =>
    setShowPassword((prev) => {
      const next = !prev;
      emit(next ? "login:peek" : "login:password", { force: true });
      return next;
    });
  const router = useRouter();

  const form = useForm<z.infer<typeof activeLoginSchema>>({
    resolver: zodResolver(activeLoginSchema),
    defaultValues: {
      user_email: "",
      user_password: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof activeLoginSchema>) => {
    setMood("thinking");
    const supabase = createClient();
    await HandleLogInSubmit({ data, supabase, router });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="auth space-y-1 relative">
        {devMode && (
          <div className="mb-2 rounded-[8px] border border-hold-accent/40 bg-hold-accent/10 px-3 py-2 text-xs text-text-primary">
            <strong>Local dev mode:</strong> Supabase <code>.env</code> is not set. Sign in with{" "}
            <code>admin</code> / <code>admin</code> to test locally.
          </div>
        )}
        <FormInput
          form={form}
          name="user_email"
          placeholder={devMode ? "Email Address (or admin)" : "Email Address"}
          onFocusField={() => {
            setMood("curious");
            setLookTarget({ x: 0.7, y: 0 });
          }}
          onBlurField={() => {
            setLookTarget(null);
            setMood("idle");
          }}
        />
        <FormInput
          form={form}
          name="user_password"
          placeholder="Password"
          type={showPassword ? "text" : "password"}
          onFocusField={() => {
            setLookTarget(null);
            emit(showPassword ? "login:peek" : "login:password", { force: true });
          }}
          onBlurField={() => {
            setMood("idle");
          }}
          rightAdornment={
            <button
              type="button"
              onClick={togglePassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="rounded-[4px] p-1 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          }
        />
        <div className="text-right">
          <Link href="/passwordreset" className="text-4 !text-Selected">
            Forgot Password?
          </Link>
        </div>
        <Button
          type="submit"
          className="mx-auto w-full px-8 bg-primary-light cursor-pointer hover:bg-[hsl(120,20%,20%)]"
        >
          <LogIn />
          <h4>Log In</h4>
        </Button>
      </form>
    </Form>
  );
};

export default LogInFrom;
