import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { DEV_SESSION_COOKIE, isLocalDevMode } from "@/lib/supabase/config";
import { createServer } from "@/lib/supabase/server";

export async function POST() {
  if (isLocalDevMode()) {
    const cookieStore = await cookies();
    if (cookieStore.get(DEV_SESSION_COOKIE)?.value === "1") {
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createServer();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user?.id || !user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ✅ Check if user already exists by ID
  const { data: existingUser, error: fetchError } = await supabase
    .from("user_info")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: "DB lookup failed" }, { status: 500 });
  }

  // ✅ If user doesn't exist, upsert idempotently (safe alongside auth trigger)
  if (!existingUser) {
    const metadata = user.user_metadata || {};
    const user_name = `u_${user.id.replace(/-/g, "").slice(0, 8)}`;

    const { error: insertError } = await supabase.from("user_info").upsert(
      {
        id: user.id,
        name: metadata.full_name || metadata.name || "No Name",
        user_email: user.email,
        user_name,
        avatar_url: metadata.avatar_url || "/chroniq.svg",
        user_DOB: "",
        createdAt: new Date().toISOString(),
      },
      { onConflict: "id", ignoreDuplicates: true }
    );

    if (insertError) {
      return NextResponse.json(
        { error: `Insert failed: ${insertError.message}` },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ ok: true });
}