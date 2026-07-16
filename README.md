"use client";

import { useMemo, useState } from "react";

const templates: Record<string, { kurum: string; hitap: string }> = {
  shgm: {
    kurum: "SIVIL HAVACILIK GENEL MUDURLUGU'NE",
    hitap: "ANKARA"
  },
  dhmi: {
    kurum: "DEVLET HAVA MEYDANLARI ISLETMESI GENEL MUDURLUGU'NE",
    hitap: "ANKARA"
  },
  ic: {
    kurum: "ILGILI MAKAMA",
    hitap: ""
  }
};

export default function LetterBuilder() {
  const [tur, setTur] = useState("shgm");
  const [sayi, setSayi] = useState("");
  const [konu, setKonu] = useState("");
  const [ilgi, setIlgi] = useState("");
  const [govde, setGovde] = useState("");
  const [adSoyad, setAdSoyad] = useState("");
  const [unvan, setUnvan] = useState("");
  const [copied, setCopied] = useState(false);

  const today = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString("tr-TR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  }, []);

  const letter = useMemo(() => {
    const t = templates[tur];
    const lines: string[] = [];
    lines.push("T.C.");
    lines.push("ZAFER HAVALIMANI ISLETMESI");
    lines.push("Operasyon ve Ticaret Mudurlugu");
    lines.push("");
    lines.push(`Sayi   : ${sayi || "....."}`);
    lines.push(`Konu   : ${konu || "....."}`);
    lines.push("");
    lines.push(`${today}`);
    lines.push("");
    lines.push(t.kurum);
    if (t.hitap) lines.push(t.hitap);
    lines.push("");
    if (ilgi.trim()) {
      lines.push(`Ilgi   : ${ilgi.trim()}`);
      lines.push("");
    }
    lines.push(govde.trim() || "[Yazi metni]");
    lines.push("");
    lines.push(
      "Bilgilerinizi ve geregini arz ederim."
    );
    lines.push("");
    lines.push("");
    lines.push(`${adSoyad || "[Ad Soyad]"}`);
    lines.push(`${unvan || "[Unvan]"}`);
    return lines.join("\n");
  }, [tur, sayi, konu, ilgi, govde, adSoyad, unvan, today]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(letter);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card">
        <h2 className="font-bold text-navy mb-3">Yazi Bilgileri</h2>
        <div className="space-y-4">
          <div>
            <label className="label">Yazi Turu</label>
            <select className="input" value={tur} onChange={(e) => setTur(e.target.value)}>
              <option value="shgm">SHGM Basvurusu</option>
              <option value="dhmi">DHMI Yazisi</option>
              <option value="ic">Ic Yazi</option>
            </select>
          </div>
          <div>
            <label className="label">Sayi</label>
            <input className="input" value={sayi} onChange={(e) => setSayi(e.target.value)} placeholder="ZHV-2026-...." />
          </div>
          <div>
            <label className="label">Konu</label>
            <input className="input" value={konu} onChange={(e) => setKonu(e.target.value)} />
          </div>
          <div>
            <label className="label">Ilgi (opsiyonel)</label>
            <input className="input" value={ilgi} onChange={(e) => setIlgi(e.target.value)} placeholder="a) ... sayili yaziniz" />
          </div>
          <div>
            <label className="label">Yazi Metni (govde)</label>
            <textarea className="input min-h-[140px]" value={govde} onChange={(e) => setGovde(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Ad Soyad</label>
              <input className="input" value={adSoyad} onChange={(e) => setAdSoyad(e.target.value)} />
            </div>
            <div>
              <label className="label">Unvan</label>
              <input className="input" value={unvan} onChange={(e) => setUnvan(e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-navy">Onizleme</h2>
          <button className="btn-gold" onClick={copy}>
            {copied ? "Kopyalandi ✔" : "Kopyala"}
          </button>
        </div>
        <pre className="whitespace-pre-wrap text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-lg p-4 min-h-[300px] font-sans">
{letter}
        </pre>
      </div>
    </div>
  );
}
