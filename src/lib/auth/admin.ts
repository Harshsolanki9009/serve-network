import "server-only";
import { redirect } from "next/navigation";
import { isAuthorizedAdminEmail } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/marketplace";

export interface AuthenticatedAdmin {
  userId: string;
  email: string;
  profile: Profile;
}

/**
 * Verifies the current Supabase Auth session server-side via auth.getUser()
 * and confirms single-admin authorization in public.profiles.
 */
export async function getAdminSession(): Promise<AuthenticatedAdmin | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || !user.email) {
    return null;
  }

  if (!isAuthorizedAdminEmail(user.email)) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "admin") {
    return null;
  }

  return {
    userId: user.id,
    email: user.email,
    profile: profile as Profile,
  };
}

export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
