import { cache } from "react";
import { cookies } from "next/headers";
import {
  DEV_SESSION_COOKIE,
  DEV_USER_PROFILE,
  isLocalDevMode,
} from "@/lib/supabase/config";
import { createServer } from "@/lib/supabase/server";

/**
 * Deduplicates user profile fetches across all Server Components within one request.
 */
export const getUserDetails = cache(async () => {
  if (isLocalDevMode()) {
    const cookieStore = await cookies();
    if (cookieStore.get(DEV_SESSION_COOKIE)?.value === "1") {
      return DEV_USER_PROFILE;
    }
    return null;
  }

  const supabase = await createServer();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (!user) {
    console.error("No logged-in user", userError);
    return null;
  }

  const { data: userData, error } = await supabase
    .from("user_info")
    .select("*") // 👈 Use "*" or specific column names, not '1'
    .eq("id", user.id) // 👈 Match against 'id' in user_info (if 'id' = auth UID)
    .maybeSingle(); // 👈 Return null cleanly if row doesn't exist yet

  if (error) {
    console.error("Failed to fetch user data", error.message);
    return null;
  }

  return userData;
});
