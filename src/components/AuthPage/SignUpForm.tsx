"use client";
import React, { useState } from "react";
import { Form } from "../ui/form";
import { Button } from "../ui/button";
import { HandleSignUpSubmit } from "@/lib/utils/AuthFunction";
import { createClient } from "@/lib/supabase/client";
import { useForm } from "react-hook-form";
import { SignUpSchema } from "@/lib/utils/FormSchemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import FormInput from "../task/form-input";
import { Eye, EyeOff } from "lucide-react";
import { useMascot } from "@/lib/utils/mascotStore";

const SignUpForm = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const { emit, setMood, setLookTarget } = useMascot();

  const togglePassword = () =>
    setShowPassword((prev) => {
      const next = !prev;
      emit(next ? "login:peek" : "login:password", { force: true });
      return next;
    });

  const form = useForm<z.infer<typeof SignUpSchema>>({
    resolver: zodResolver(SignUpSchema),
    defaultValues: {
      name: "",
      user_email: "",
      user_password: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof SignUpSchema>) => {
    setMood("thinking");
    const supabase = createClient();
    await HandleSignUpSubmit({ data, supabase, router });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="auth space-y-1">
        <FormInput
          form={form}
          name="name"
          placeholder="Name"
          onFocusField={() => {
            setMood("curious");
            setLookTarget({ x: 0.7, y: -0.2 });
          }}
          onBlurField={() => {
            setLookTarget(null);
            setMood("idle");
          }}
        />
        <FormInput
          form={form}
          name="user_email"
          placeholder="Email Address"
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
        <Button
          type="submit"
          className="mx-auto w-full px-8 cursor-pointer"
        >
          Sign Up
        </Button>
      </form>
    </Form>
  );
};

export default SignUpForm;
