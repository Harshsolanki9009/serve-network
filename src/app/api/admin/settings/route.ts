import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/api-guard";
import { siteSettingsMutationSchema } from "@/lib/validators/admin";

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = siteSettingsMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid settings payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const payload = {
    singleton_key: true,
    business_name: d.business_name || null,
    tagline: d.tagline || null,
    upi_id: d.upi_id || null,
    upi_payee_name: d.upi_payee_name || null,
    upi_qr_image_url: d.upi_qr_image_url || null,
    upi_instructions: d.upi_instructions || null,
    whatsapp_number: d.whatsapp_number || null,
    whatsapp_chat_url: d.whatsapp_chat_url || null,
    whatsapp_support_qr_url: d.whatsapp_support_qr_url || null,
    whatsapp_default_message: d.whatsapp_default_message || null,
    community_invite_url: d.community_invite_url || null,
    community_qr_image_url: d.community_qr_image_url || null,
    community_title: d.community_title || null,
    community_description: d.community_description || null,
    homepage_banner_title: d.homepage_banner_title || null,
    homepage_banner_subtitle: d.homepage_banner_subtitle || null,
    announcement_enabled: d.announcement_enabled,
    announcement_text: d.announcement_text || null,
    announcement_link: d.announcement_link || null,
    support_email: d.support_email || null,
    footer_text: d.footer_text || null,
  };

  const { data, error } = await auth.supabase
    .from("site_settings")
    .upsert(payload, { onConflict: "singleton_key" })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("site-settings", { expire: 0 });
  return NextResponse.json({ settings: data });
}
