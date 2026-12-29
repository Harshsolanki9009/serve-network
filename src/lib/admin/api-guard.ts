import "server-only";
import { NextResponse } from "next/server";
import { getAdminSession, type AuthenticatedAdmin } from "@/lib/auth/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type AdminSupabase = NonNullable<
  Awaited<ReturnType<typeof createServerSupabaseClient>>
>;

export type AdminApiGuardResult =
  | { ok: true; admin: AuthenticatedAdmin; supabase: AdminSupabase }
  | { ok: false; response: NextResponse };

export async function requireAdminApi(): Promise<AdminApiGuardResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Supabase backend is not configured." },
        { status: 503 }
      ),
    };
  }

  const admin = await getAdminSession();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Administrator authentication required." },
        { status: 401 }
      ),
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unable to initialize authenticated database client." },
        { status: 503 }
      ),
    };
  }

  return { ok: true, admin, supabase };
}
