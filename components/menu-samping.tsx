"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, LogOut, type LucideIcon } from "lucide-react";

export type ItemMenu = { href: string; label: string; icon: LucideIcon };

// Menu samping dashboard.
// Di HP: lajur sempit berisi ikon saja; tombol ☰ membuka menu lengkap di atas isi halaman.
// Di laptop (md ke atas): menu lebar dengan ikon dan tulisan.
export default function MenuSamping({
  items,
  onLogout,
}: {
  items: ItemMenu[];
  onLogout: () => void;
}) {
  const [buka, setBuka] = useState(false);
  const label = buka ? "inline" : "hidden md:inline";
  const rata = buka ? "justify-start" : "justify-center md:justify-start";

  return (
    <div className="relative w-16 md:w-64 shrink-0">
      {buka && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setBuka(false)}
        />
      )}

      <aside
        className={`${buka ? "w-60" : "w-16"} md:w-64 absolute md:static inset-y-0 left-0 z-40 h-full bg-warna2 p-2 md:p-4 flex flex-col justify-between shadow-lg transition-[width]`}
      >
        <div>
          <div className={`flex items-center gap-2 mb-6 ${rata}`}>
            <button
              type="button"
              onClick={() => setBuka(!buka)}
              className="md:hidden bg-warna1 text-background p-2 rounded hover:bg-warna4"
              aria-label={buka ? "Tutup menu" : "Buka menu"}
            >
              {buka ? <X size={22} /> : <Menu size={22} />}
            </button>
            <h2 className={`${label} text-xl font-bold text-background`}>Dashboard</h2>
          </div>

          <nav className="flex flex-col gap-3">
            {items.map(({ href, label: teks, icon: Ikon }) => (
              <Link
                key={href}
                href={href}
                title={teks}
                className={`flex items-center gap-3 bg-warna1 text-background px-3 py-2 rounded hover:bg-warna4 ${rata}`}
              >
                <Ikon size={20} className="shrink-0" />
                <span className={label}>{teks}</span>
              </Link>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={onLogout}
          title="Logout"
          className={`flex items-center gap-3 bg-warna6 text-background px-3 py-2 mt-6 rounded hover:bg-warna7 ${rata}`}
        >
          <LogOut size={20} className="shrink-0" />
          <span className={label}>Logout</span>
        </button>
      </aside>
    </div>
  );
}
