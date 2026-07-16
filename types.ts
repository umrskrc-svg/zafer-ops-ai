"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

interface Props {
  currentUserId: string;
  profiles: Profile[];
}

export default function UserManager({ currentUserId, profiles }: Props) {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("personel");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/create-user", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          full_name: fullName.trim(),
          role
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg("Hata: " + (data.error || "Kullanici olusturulamadi."));
      } else {
        setMsg("Kullanici olusturuldu: " + email);
        setEmail("");
        setFullName("");
        setPassword("");
        setRole("personel");
        router.refresh();
      }
    } catch {
      setMsg("Sunucuya ulasilamadi.");
    } finally {
      setSaving(false);
    }
  }

  async function changeRole(id: string, newRole: string) {
    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", id);
    if (error) {
      setMsg("Hata: " + error.message);
    } else {
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="font-bold text-navy mb-3">Yeni Kullanici Olustur</h2>
        <form onSubmit={createUser} className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Ad Soyad</label>
            <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div>
            <label className="label">E-posta (kullanici adi) *</label>
            <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Sifre * (en az 6 karakter)</label>
            <input type="text" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <div>
            <label className="label">Rol</label>
            <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="personel">Personel</option>
              <option value="yonetici">Yonetici</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <button className="btn-primary" disabled={saving}>
              {saving ? "Olusturuluyor..." : "Kullanici Olustur"}
            </button>
          </div>
        </form>
        {msg && <p className="mt-3 text-sm text-navy">{msg}</p>}
      </div>

      <div className="card">
        <h2 className="font-bold text-navy mb-3">Kullanici Listesi</h2>
        <div className="space-y-2">
          {profiles.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between border border-gray-200 rounded-lg p-3"
            >
              <div>
                <p className="font-semibold text-gray-800">
                  {p.full_name || "(isimsiz)"}
                </p>
                <p className="text-xs text-gray-500">
                  {p.role === "yonetici" ? "Yonetici" : "Personel"}
                </p>
              </div>
              <select
                className="input !w-auto !py-1 text-sm"
                value={p.role}
                disabled={p.id === currentUserId}
                onChange={(e) => changeRole(p.id, e.target.value)}
              >
                <option value="personel">Personel</option>
                <option value="yonetici">Yonetici</option>
              </select>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Not: Kendi rolunuzu bu ekrandan degistiremezsiniz.
        </p>
      </div>
    </div>
  );
}
