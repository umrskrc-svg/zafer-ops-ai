import { createClient } from "@/lib/supabase/server";
import DocumentManager from "./DocumentManager";

export const dynamic = "force-dynamic";

export default async function DokumanlarPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user!.id)
    .single();

  const isAdmin = profile?.role === "yonetici";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Dokuman Yonetimi</h1>
        <p className="text-gray-500 text-sm">
          Dokuman yukleyin, onaylayin ve kaynak parcalar ekleyin.
        </p>
      </div>
      <DocumentManager userId={user!.id} isAdmin={isAdmin} />
    </div>
  );
}
