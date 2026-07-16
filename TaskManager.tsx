import { NextResponse } from "next/server";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    // 1) Istegi yapan kullaniciyi ve rolunu dogrula
    const supabase = await createServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Oturum bulunamadi." }, { status: 401 });
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role !== "yonetici") {
      return NextResponse.json(
        { error: "Bu islem icin yonetici yetkisi gerekli." },
        { status: 403 }
      );
    }

    // 2) Girdileri al
    const { email, password, full_name, role } = await request.json();
    if (!email || !password || password.length < 6) {
      return NextResponse.json(
        { error: "Gecerli e-posta ve en az 6 karakterli sifre gerekli." },
        { status: 400 }
      );
    }
    const finalRole = role === "yonetici" ? "yonetici" : "personel";

    // 3) Service role ile kullaniciyi olustur (sadece sunucuda)
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!serviceKey) {
      return NextResponse.json(
        {
          error:
            "SUPABASE_SERVICE_ROLE_KEY tanimli degil. Kullaniciyi Supabase panelinden ekleyin."
        },
        { status: 500 }
      );
    }
    const admin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      serviceKey,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: created, error: createErr } =
      await admin.auth.admin.createUser({
        email: email.trim(),
        password,
        email_confirm: true,
        user_metadata: { full_name: full_name || email, role: finalRole }
      });

    if (createErr) {
      return NextResponse.json({ error: createErr.message }, { status: 400 });
    }

    // 4) Profil trigger'i olusturur; yine de rolu garanti altina al
    if (created.user) {
      await admin
        .from("profiles")
        .upsert({
          id: created.user.id,
          full_name: full_name || email,
          role: finalRole
        });
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Beklenmeyen hata." },
      { status: 500 }
    );
  }
}
