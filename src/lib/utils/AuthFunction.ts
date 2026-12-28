'use client'
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { LogInSchema, SignUpSchema } from "./FormSchemas";
import { customAlphabet} from "nanoid";
import { toast } from "sonner";
import { emitMascot } from "./mascotStore";

const HandleSignUpSubmit = async ({
  data,
  supabase,
  router,
}: {
  data: z.infer<typeof SignUpSchema>;
  supabase: SupabaseClient;
  router: AppRouterInstance;
}) => {
    const nanoid = customAlphabet("1234567890abcdefghijklmnopqrstuvwxyz", 6);
    const generateRandomUsername = () => `u_${nanoid()}`;

    const { name, user_email, user_password } = data;
    const user_name = generateRandomUsername();
    const avatar_url = "/chroniq.svg";

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: user_email.trim(),
      password: user_password,
    });

    if (authError) {
      emitMascot("login:error", { force: true });
      toast.error(authError.message);
      return;
    }

    const userId = authData.user?.id;
    if (!userId) {
      emitMascot("login:error", { force: true });
      toast.error("Error");
      return;
    }

    const { error: insertError } = await supabase.from("user_info").upsert(
      {
        id: userId,
        name,
        user_name,
        user_email: user_email.trim(),
        avatar_url,
        createdAt: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (insertError) {
      emitMascot("login:error", { force: true });
      toast.error("Error. Please try again.");
      return;
    }

    emitMascot("login:success", { force: true });
    toast.success("Sign up successful! Redirecting...");
    router.push("/u/home");
  };

const HandleLogInSubmit = async ({
  data,
  supabase,
  router,
}: {
  data: z.infer<typeof LogInSchema>;
  supabase: SupabaseClient;
  router: AppRouterInstance;
}) => {
    const { user_email, user_password } = data;

    const { error } = await supabase.auth.signInWithPassword({
      email: user_email,
      password: user_password,
    });

    if (error) {
      emitMascot("login:error", { force: true });
      toast.error(error.message || "Failed to sign in");
      console.error("Login error:", error.message);
      return;
    }

    emitMascot("login:success", { force: true });
    toast.success("Logged in successfully!");
    router.push("/u/home");
  };

  export {HandleSignUpSubmit, HandleLogInSubmit}