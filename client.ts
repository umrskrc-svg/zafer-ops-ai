import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import UserManager from "./UserManager";
import type { Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function KullanicilarPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user!.id)
    .single();

  // Sadece yonetici erisebilir
  if (profile?.role !== "yonetici") {
    redirect("/panel");
  }

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, role, created_at")
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Kullanici Yonetimi</h1>
        <p className="text-gray-500 text-sm">
          Yeni kullanici olusturun ve rolleri yonetin.
        </p>
      </div>
      <UserManager currentUserId={user!.id} profiles={(profiles || []) as Profile[]} />
    </div>
  );
}
