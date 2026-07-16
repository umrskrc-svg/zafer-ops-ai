"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { TaskRow, Profile } from "@/lib/types";

interface Props {
  userId: string;
  isAdmin: boolean;
  profiles: Profile[];
}

const statusLabels: Record<string, string> = {
  acik: "Acik",
  devam: "Devam Ediyor",
  tamamlandi: "Tamamlandi"
};

const priorityColors: Record<string, string> = {
  dusuk: "bg-gray-100 text-gray-600",
  orta: "bg-blue-100 text-blue-700",
  yuksek: "bg-orange/20 text-orange"
};

export default function TaskManager({ userId, isAdmin, profiles }: Props) {
  const supabase = createClient();
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [priority, setPriority] = useState("orta");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  function nameOf(id: string | null) {
    if (!id) return "Atanmadi";
    return profiles.find((p) => p.id === id)?.full_name || "Bilinmeyen";
  }

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });
    setTasks((data || []) as TaskRow[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    const { error } = await supabase.from("tasks").insert({
      title: title.trim(),
      description: description.trim() || null,
      assigned_to: assignedTo || null,
      priority,
      due_date: dueDate || null,
      status: "acik",
      created_by: userId
    });
    setSaving(false);
    if (error) {
      setMsg("Hata: " + error.message);
    } else {
      setTitle("");
      setDescription("");
      setAssignedTo("");
      setPriority("orta");
      setDueDate("");
      setMsg("Gorev olusturuldu.");
      load();
    }
  }

  async function changeStatus(id: string, status: string) {
    const { error } = await supabase.from("tasks").update({ status }).eq("id", id);
    if (error) setMsg("Hata: " + error.message);
    load();
  }

  async function remove(id: string) {
    if (!confirm("Gorev silinsin mi?")) return;
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) setMsg("Hata: " + error.message);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="font-bold text-navy mb-3">Yeni Gorev</h2>
        <form onSubmit={create} className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label">Baslik *</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="md:col-span-2">
            <label className="label">Aciklama</label>
            <textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <label className="label">Atanan Kisi</label>
            <select className="input" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
              <option value="">— Secilmedi —</option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Oncelik</label>
            <select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="dusuk">Dusuk</option>
              <option value="orta">Orta</option>
              <option value="yuksek">Yuksek</option>
            </select>
          </div>
          <div>
            <label className="label">Termin</label>
            <input type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <button className="btn-primary" disabled={saving}>
              {saving ? "Kaydediliyor..." : "Gorev Olustur"}
            </button>
          </div>
        </form>
        {msg && <p className="mt-3 text-sm text-navy">{msg}</p>}
      </div>

      <div className="card">
        <h2 className="font-bold text-navy mb-3">Gorev Listesi</h2>
        {loading ? (
          <p className="text-sm text-gray-400">Yukleniyor...</p>
        ) : tasks.length === 0 ? (
          <p className="text-sm text-gray-400">Henuz gorev yok.</p>
        ) : (
          <div className="space-y-3">
            {tasks.map((t) => (
              <div key={t.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <p className="font-semibold text-gray-800">{t.title}</p>
                    {t.description && (
                      <p className="text-sm text-gray-500 mt-1">{t.description}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      👤 {nameOf(t.assigned_to)}
                      {t.due_date ? ` · 📅 ${t.due_date}` : ""}
                    </p>
                  </div>
                  <span className={`badge ${priorityColors[t.priority]}`}>
                    {t.priority}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mt-3 items-center">
                  <select
                    className="input !w-auto !py-1 text-sm"
                    value={t.status}
                    onChange={(e) => changeStatus(t.id, e.target.value)}
                  >
                    <option value="acik">{statusLabels.acik}</option>
                    <option value="devam">{statusLabels.devam}</option>
                    <option value="tamamlandi">{statusLabels.tamamlandi}</option>
                  </select>
                  {isAdmin && (
                    <button className="btn-ghost text-red-700" onClick={() => remove(t.id)}>
                      🗑 Sil
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
