import { createClient } from "@/lib/supabase/server";
import TaskManager from "./TaskManager";
import type { Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function GorevlerPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user!.id)
    .single();

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, role, created_at")
    .order("full_name", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Gorev Yonetimi</h1>
        <p className="text-gray-500 text-sm">
          Gorev olusturun, personele atayin ve durumunu takip edin.
        </p>
      </div>
      <TaskManager
        userId={user!.id}
        isAdmin={profile?.role === "yonetici"}
        profiles={(profiles || []) as Profile[]}
      />
    </div>
  );
}
