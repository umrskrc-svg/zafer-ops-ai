import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function countRows(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: string,
  filter?: { col: string; val: string }
) {
  let query = supabase.from(table).select("*", { count: "exact", head: true });
  if (filter) query = query.eq(filter.col, filter.val);
  const { count } = await query;
  return count ?? 0;
}

export default async function DashboardPage() {
  const supabase = await createClient();

  const [
    totalDocs,
    approvedDocs,
    openTasks,
    newSafety
  ] = await Promise.all([
    countRows(supabase, "documents"),
    countRows(supabase, "documents", { col: "status", val: "onayli" }),
    countRows(supabase, "tasks", { col: "status", val: "acik" }),
    countRows(supabase, "safety_reports", { col: "status", val: "yeni" })
  ]);

  const { data: recentTasks } = await supabase
    .from("tasks")
    .select("id, title, status, priority, due_date")
    .order("created_at", { ascending: false })
    .limit(5);

  const { data: recentSafety } = await supabase
    .from("safety_reports")
    .select("id, description, severity, status, location")
    .order("created_at", { ascending: false })
    .limit(5);

  const cards = [
    { label: "Toplam Dokuman", value: totalDocs, color: "bg-navy", href: "/panel/dokumanlar" },
    { label: "Onayli Dokuman", value: approvedDocs, color: "bg-gold", href: "/panel/dokumanlar" },
    { label: "Acik Gorev", value: openTasks, color: "bg-orange", href: "/panel/gorevler" },
    { label: "Yeni Safety", value: newSafety, color: "bg-red-600", href: "/panel/safety" }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Ana Panel</h1>
        <p className="text-gray-500 text-sm">
          Zafer Havalimani operasyon ozeti
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="block">
            <div className="card hover:shadow-md transition">
              <div
                className={`${c.color} text-white w-10 h-10 rounded-lg flex items-center justify-center font-extrabold`}
              >
                {c.value}
              </div>
              <p className="mt-3 text-sm font-semibold text-gray-600">
                {c.label}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-navy">Son Gorevler</h2>
            <Link href="/panel/gorevler" className="text-sm text-orange font-semibold">
              Tumu →
            </Link>
          </div>
          <ul className="space-y-2">
            {recentTasks && recentTasks.length > 0 ? (
              recentTasks.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between text-sm border-b border-gray-100 pb-2"
                >
                  <span className="text-gray-700">{t.title}</span>
                  <span className="badge bg-gray-100 text-gray-600">
                    {t.status}
                  </span>
                </li>
              ))
            ) : (
              <li className="text-sm text-gray-400">Henuz gorev yok.</li>
            )}
          </ul>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-navy">Son Safety Bildirimleri</h2>
            <Link href="/panel/safety" className="text-sm text-orange font-semibold">
              Tumu →
            </Link>
          </div>
          <ul className="space-y-2">
            {recentSafety && recentSafety.length > 0 ? (
              recentSafety.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between text-sm border-b border-gray-100 pb-2"
                >
                  <span className="text-gray-700 truncate mr-2">
                    {s.location ? `${s.location} — ` : ""}
                    {s.description}
                  </span>
                  <span className="badge bg-gray-100 text-gray-600 shrink-0">
                    {s.severity}
                  </span>
                </li>
              ))
            ) : (
              <li className="text-sm text-gray-400">Henuz bildirim yok.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
