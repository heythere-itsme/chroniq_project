export function getSupabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || undefined;
}

export function getSupabaseKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    undefined
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseKey());
}

/**
 * Strictly enabled only during local development when Supabase env vars are missing.
 * Never activates in production builds or when real Supabase credentials are configured.
 */
export function isLocalDevMode(): boolean {
  return process.env.NODE_ENV !== "production" && !isSupabaseConfigured();
}

export const DEV_SESSION_COOKIE = "chroniq_dev_session";
export const DEV_USER_ID = "00000000-0000-0000-0000-000000000001";

export const DEV_USER_PROFILE = {
  id: DEV_USER_ID,
  name: "Admin (Local Dev)",
  user_name: "admin",
  user_email: "admin@chroniq.local",
  user_DOB: "",
  createdAt: "2026-12-01T00:00:00.000Z",
  avatar_url: "/chroniq.svg",
};
