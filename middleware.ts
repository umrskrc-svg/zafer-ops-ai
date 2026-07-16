"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DocumentRow } from "@/lib/types";

interface Props {
  userId: string;
  isAdmin: boolean;
}

// Metni paragraflara bolup, "MADDE X" tespit ederek parcalara ayirir
function splitToChunks(content: string) {
  const parts = content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  return parts.map((p) => {
    const m = p.match(/MADDE\s+(\d+)/i);
    return { madde: m ? `MADDE ${m[1]}` : null, page: null as number | null, content: p };
  });
}

export default function DocumentManager({ userId, isAdmin }: Props) {
  const supabase = createClient();
  const [docs, setDocs] = useState<DocumentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  // form
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [revision, setRevision] = useState("Rev.00");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadDocs() {
    setLoading(true);
    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setDocs(data as DocumentRow[]);
    setLoading(false);
  }

  useEffect(() => {
    loadDocs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      let storagePath: string | null = null;

      if (file) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${userId}/${Date.now()}_${safeName}`;
        const { error: upErr } = await supabase.storage
          .from("documents")
          .upload(path, file);
        if (upErr) throw upErr;
        storagePath = path;
      }

      const { data: doc, error: insErr } = await supabase
        .from("documents")
        .insert({
          title: title.trim(),
          category: category.trim() || null,
          revision: revision.trim() || "Rev.00",
          status: "beklemede",
          storage_path: storagePath,
          content: content.trim() || null,
          uploaded_by: userId
        })
        .select()
        .single();
      if (insErr) throw insErr;

      // Icerik varsa otomatik kaynak parcalari olustur
      if (content.trim() && doc) {
        const chunks = splitToChunks(content).map((c) => ({
          document_id: doc.id,
          page: c.page,
          madde: c.madde,
          content: c.content
        }));
        if (chunks.length > 0) {
          const { error: chErr } = await supabase
            .from("document_chunks")
            .insert(chunks);
          if (chErr) throw chErr;
        }
      }

      setMsg("Dokuman yuklendi. (Onay bekliyor)");
      setTitle("");
      setCategory("");
      setRevision("Rev.00");
      setContent("");
      setFile(null);
      const fileInput = document.getElementById("fileInput") as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";
      await loadDocs();
    } catch (err: any) {
      setMsg("Hata: " + (err?.message || "Yukleme basarisiz."));
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(id: string, status: "onayli" | "reddedildi") {
    const { error } = await supabase
      .from("documents")
      .update({ status })
      .eq("id", id);
    if (error) setMsg("Hata: " + error.message);
    await loadDocs();
  }

  async function deleteDoc(id: string) {
    if (!confirm("Bu dokuman ve tum kaynak parcalari silinsin mi?")) return;
    const { error } = await supabase.from("documents").delete().eq("id", id);
    if (error) setMsg("Hata: " + error.message);
    await loadDocs();
  }

  async function download(path: string) {
    const { data, error } = await supabase.storage
      .from("documents")
      .createSignedUrl(path, 120);
    if (error || !data) {
      setMsg("Dosya acilamadi: " + (error?.message || ""));
      return;
    }
    window.open(data.signedUrl, "_blank");
  }

  return (
    <div className="space-y-6">
      {/* YUKLEME FORMU */}
      <div className="card">
        <h2 className="font-bold text-navy mb-3">Yeni Dokuman Yukle</h2>
        <form onSubmit={handleUpload} className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Baslik *</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className="label">Kategori</label>
            <input className="input" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Safety / Operasyon / ARFF" />
          </div>
          <div>
            <label className="label">Revizyon</label>
            <input className="input" value={revision} onChange={(e) => setRevision(e.target.value)} placeholder="Rev.02" />
          </div>
          <div>
            <label className="label">Dosya (opsiyonel)</label>
            <input id="fileInput" type="file" className="input" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </div>
          <div className="md:col-span-2">
            <label className="label">Icerik metni (opsiyonel — soru-cevap icin)</label>
            <textarea
              className="input min-h-[120px]"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Dokuman metnini buraya yapistirin. Bos satirla ayrilan her paragraf ayri kaynak parcasi olur. 'MADDE 5' gibi ifadeler otomatik yakalanir."
            />
          </div>
          <div className="md:col-span-2">
            <button className="btn-primary" disabled={saving}>
              {saving ? "Yukleniyor..." : "Yukle"}
            </button>
          </div>
        </form>
        {msg && <p className="mt-3 text-sm text-navy">{msg}</p>}
      </div>

      {/* DOKUMAN LISTESI */}
      <div className="card">
        <h2 className="font-bold text-navy mb-3">Dokuman Listesi</h2>
        {loading ? (
          <p className="text-sm text-gray-400">Yukleniyor...</p>
        ) : docs.length === 0 ? (
          <p className="text-sm text-gray-400">Henuz dokuman yok.</p>
        ) : (
          <div className="space-y-3">
            {docs.map((d) => (
              <DocItem
                key={d.id}
                doc={d}
                isAdmin={isAdmin}
                onApprove={() => setStatus(d.id, "onayli")}
                onReject={() => setStatus(d.id, "reddedildi")}
                onDelete={() => deleteDoc(d.id)}
                onDownload={() => d.storage_path && download(d.storage_path)}
                onRefresh={loadDocs}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function statusBadge(status: string) {
  if (status === "onayli") return "bg-green-100 text-green-700";
  if (status === "reddedildi") return "bg-red-100 text-red-700";
  return "bg-yellow-100 text-yellow-700";
}

function DocItem({
  doc,
  isAdmin,
  onApprove,
  onReject,
  onDelete,
  onDownload,
  onRefresh
}: {
  doc: DocumentRow;
  isAdmin: boolean;
  onApprove: () => void;
  onReject: () => void;
  onDelete: () => void;
  onDownload: () => void;
  onRefresh: () => void;
}) {
  const supabase = createClient();
  const [showChunk, setShowChunk] = useState(false);
  const [page, setPage] = useState("");
  const [madde, setMadde] = useState("");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  async function addChunk(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from("document_chunks").insert({
      document_id: doc.id,
      page: page ? parseInt(page, 10) : null,
      madde: madde.trim() || null,
      content: text.trim()
    });
    setSaving(false);
    if (!error) {
      setPage("");
      setMadde("");
      setText("");
      setShowChunk(false);
      onRefresh();
    } else {
      alert("Hata: " + error.message);
    }
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="font-semibold text-gray-800">{doc.title}</p>
          <p className="text-xs text-gray-500">
            {doc.category || "Genel"} · {doc.revision}
          </p>
        </div>
        <span className={`badge ${statusBadge(doc.status)}`}>{doc.status}</span>
      </div>

      <div className="flex flex-wrap gap-2 mt-3">
        {doc.storage_path && (
          <button className="btn-ghost" onClick={onDownload}>
            📎 Dosyayi Ac
          </button>
        )}
        {isAdmin && (
          <>
            {doc.status !== "onayli" && (
              <button className="btn-ghost text-green-700" onClick={onApprove}>
                ✔ Onayla
              </button>
            )}
            {doc.status !== "reddedildi" && (
              <button className="btn-ghost text-red-700" onClick={onReject}>
                ✖ Reddet
              </button>
            )}
            <button
              className="btn-ghost text-navy"
              onClick={() => setShowChunk((v) => !v)}
            >
              ＋ Kaynak Parca
            </button>
            <button className="btn-ghost text-red-700" onClick={onDelete}>
              🗑 Sil
            </button>
          </>
        )}
      </div>

      {isAdmin && showChunk && (
        <form
          onSubmit={addChunk}
          className="mt-3 grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-lg"
        >
          <div>
            <label className="label">Sayfa</label>
            <input className="input" value={page} onChange={(e) => setPage(e.target.value)} placeholder="12" />
          </div>
          <div>
            <label className="label">Madde</label>
            <input className="input" value={madde} onChange={(e) => setMadde(e.target.value)} placeholder="MADDE 5" />
          </div>
          <div className="col-span-2">
            <label className="label">Metin *</label>
            <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} required />
          </div>
          <div className="col-span-2">
            <button className="btn-gold" disabled={saving}>
              {saving ? "Ekleniyor..." : "Parca Ekle"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
