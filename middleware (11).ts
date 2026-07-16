import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Nav from "./Nav";

export default async function PanelLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/giris");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  const role = (profile?.role === "yonetici" ? "yonetici" : "personel") as
    | "yonetici"
    | "personel";
  const fullName = profile?.full_name || user.email || "Kullanici";

  return (
    <div className="min-h-screen">
      <Nav role={role} fullName={fullName} />
      <div className="md:pl-56">
        <main className="p-4 md:p-6">
          <div className="max-w-5xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
