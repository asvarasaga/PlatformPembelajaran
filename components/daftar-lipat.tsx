"use client";

import { useState, type ReactNode } from "react";

// Daftar di samping (topik, latihan, tugas).
// Di HP daftar dilipat: tampil judul + yang sedang dibuka, tombol "Pilih" membuka daftar,
// dan daftar menutup lagi setelah salah satu dipilih. Di laptop daftar selalu terbuka.
export default function DaftarLipat({
  judul,
  terpilih,
  children,
}: {
  judul: string;
  terpilih?: string;
  children: ReactNode;
}) {
  const [buka, setBuka] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(!buka)}
        aria-expanded={buka}
        className="md:hidden w-full flex items-center justify-between gap-3 text-left"
      >
        <span className="min-w-0">
          <span className="block text-2xl font-bold">{judul}</span>
          {terpilih && <span className="block text-sm truncate">Sedang dibuka: {terpilih}</span>}
        </span>
        <span className="shrink-0 rounded bg-warna1 text-background px-3 py-1 text-sm font-semibold">
          {buka ? "Tutup ▲" : "Pilih ▼"}
        </span>
      </button>
      <h2 className="hidden md:block text-2xl font-bold mb-4">{judul}</h2>
      <div className={`${buka ? "block mt-4" : "hidden"} md:block`} onClick={() => setBuka(false)}>
        {children}
      </div>
    </>
  );
}
