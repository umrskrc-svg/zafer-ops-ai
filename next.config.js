"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface NavProps {
  role: "yonetici" | "personel";
  fullName: string;
}

const items = [
  { href: "/panel", label: "Ana Panel", icon: "🏠" },
  { href: "/panel/dokumanlar", label: "Dokumanlar", icon: "📄" },
  { href: "/panel/soru-cevap", label: "Soru-Cevap", icon: "💬" },
  { href: "/panel/gorevler", label: "Gorevler", icon: "✅" },
  { href: "/panel/safety", label: "Safety", icon: "⚠️" },
  { href: "/panel/yazismalar", label: "Resmi Yazi", icon: "✉️" }
];

export default function Nav({ role, fullName }: NavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const links =
    role === "yonetici"
      ? [
          ...items,
          { href: "/panel/kullanicilar", label: "Kullanicilar", icon: "👥" }
        ]
      : items;

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/giris");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/panel") return pathname === "/panel";
    return pathname.startsWith(href);
  }

  return (
    <>
      {/* UST BAR */}
      <header className="bg-navy text-white sticky top-0 z-40 h-14 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <button
            className="md:hidden text-2xl leading-none"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            ☰
          </button>
          <div className="w-8 h-8 rounded-lg bg-gold text-navy flex items-center justify-center font-extrabold">
            Z
          </div>
          <span className="font-bold tracking-wide">ZAFER OPS AI</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-sm text-gold">
            {fullName} · {role === "yonetici" ? "Yonetici" : "Personel"}
          </span>
          <button
            onClick={signOut}
            className="btn-ghost !text-white !border-white/30"
          >
            Cikis
          </button>
        </div>
      </header>

      {/* MASAUSTU YAN MENU (sabit) */}
      <aside className="hidden md:block fixed top-14 left-0 bottom-0 w-56 bg-white border-r border-gray-200 p-3 z-30">
        <NavLinks links={links} isActive={isActive} />
      </aside>

      {/* MOBIL ACILIR MENU */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setOpen(false)}
        >
          <div
            className="absolute left-0 top-0 bottom-0 w-64 bg-white p-3 shadow-xl pt-16"
            onClick={(e) => e.stopPropagation()}
          >
            <NavLinks
              links={links}
              isActive={isActive}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}

function NavLinks({
  links,
  isActive,
  onNavigate
}: {
  links: { href: string; label: string; icon: string }[];
  isActive: (href: string) => boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav className="space-y-1">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          onClick={onNavigate}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition ${
            isActive(l.href)
              ? "bg-navy text-white"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          <span>{l.icon}</span>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
