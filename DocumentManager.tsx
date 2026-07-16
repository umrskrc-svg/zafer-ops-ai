import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ChunkResult } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { question } = await request.json();

    if (!question || typeof question !== "string" || question.trim().length < 3) {
      return NextResponse.json(
        { error: "Lutfen gecerli bir soru yazin." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Oturum bulunamadi." }, { status: 401 });
    }

    // Onayli dokumanlarda kaynakli arama
    const { data, error } = await supabase.rpc("search_chunks", {
      q: question.trim()
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const sources = (data || []) as ChunkResult[];

    if (sources.length === 0) {
      return NextResponse.json({
        answer:
          "Onayli dokumanlarda bu soruyla eslesen bir kaynak bulunamadi. Farkli anahtar kelimelerle deneyin veya ilgili dokumanin onayli oldugundan emin olun.",
        sources: []
      });
    }

    // Yapay zeka anahtari varsa akici cevap uret; yoksa kaynak parcalarini dogrudan don
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      const answer = sources
        .map(
          (s, i) =>
            `${i + 1}. ${s.content}\n   (Kaynak: ${s.title}, ${s.revision || ""}${
              s.page ? ", Sayfa " + s.page : ""
            }${s.madde ? ", " + s.madde : ""})`
        )
        .join("\n\n");
      return NextResponse.json({ answer, sources });
    }

    // Anthropic ile sentezle
    const model = process.env.ANTHROPIC_MODEL || "claude-haiku-4-5-20251001";
    const context = sources
      .map(
        (s, i) =>
          `[Kaynak ${i + 1}] Dokuman: ${s.title} (${s.revision || ""})${
            s.page ? ", Sayfa " + s.page : ""
          }${s.madde ? ", " + s.madde : ""}\n${s.content}`
      )
      .join("\n\n");

    const prompt = `Sen Zafer Havalimani operasyon asistanisin. Sadece asagidaki kaynaklara dayanarak Turkce cevap ver. Kaynaklarda olmayan bilgi uydurma. Cevabin sonunda kullandigin kaynaklari "(Kaynak: dokuman, revizyon, sayfa, madde)" formatinda belirt.\n\nKAYNAKLAR:\n${context}\n\nSORU: ${question.trim()}`;

    const aiRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }]
      })
    });

    if (!aiRes.ok) {
      // AI hatasi olursa kaynak parcalarina geri don
      const answer = sources.map((s) => s.content).join("\n\n");
      return NextResponse.json({ answer, sources });
    }

    const aiData = await aiRes.json();
    const answer =
      (aiData.content || [])
        .filter((b: any) => b.type === "text")
        .map((b: any) => b.text)
        .join("\n") || sources.map((s) => s.content).join("\n\n");

    return NextResponse.json({ answer, sources });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Beklenmeyen hata." },
      { status: 500 }
    );
  }
}
