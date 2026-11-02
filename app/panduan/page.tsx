"use client";

import { useState } from "react";
import { BookOpen, GraduationCap, Info, Lightbulb, Presentation } from "lucide-react";
import panduan from "@/lib/panduan.json";

type Bagian = { judul: string; gambar: string; langkah: string[]; catatan?: string };

const tabs = [
  { id: "siswa", label: "Untuk Siswa", icon: GraduationCap },
  { id: "guru", label: "Untuk Guru", icon: Presentation },
  { id: "umum", label: "Umum", icon: Info },
] as const;

function KartuBagian({ bagian, nomor }: { bagian: Bagian; nomor: number }) {
  return (
    // id dipakai sebagai jangkar agar setiap bagian mudah di-screenshot satu per satu
    <section id={`bagian-${nomor}`} className="rounded-2xl bg-warna5 p-6 shadow-md scroll-mt-24">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warna1 text-white font-bold">
          {nomor}
        </span>
        <h2 className="text-xl font-bold text-warna4">{bagian.judul}</h2>
      </div>

      <ol className="mt-4 space-y-2 list-decimal pl-6 text-warna4/90">
        {bagian.langkah.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ol>

      {bagian.catatan && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-warna2/15 p-3 text-sm text-warna4">
          <Lightbulb className="h-4 w-4 mt-0.5 shrink-0 text-warna2" />
          <span>{bagian.catatan}</span>
        </div>
      )}
    </section>
  );
}

export default function PanduanPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("siswa");
  const daftar: Bagian[] = panduan[tab];

  return (
    <div className="bg-warna3 min-h-screen">
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center gap-2 text-warna2 font-semibold">
          <BookOpen className="h-5 w-5" /> Panduan
        </div>
        <h1 className="mt-1 text-3xl md:text-4xl font-extrabold text-warna4">{panduan.judul}</h1>
        <p className="mt-2 text-warna4/75">{panduan.subjudul}</p>

        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-semibold transition ${
                tab === id ? "bg-warna1 text-white shadow" : "bg-warna5 text-warna4 hover:bg-warna2 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-6">
          {daftar.map((b, i) => (
            <KartuBagian key={b.judul} bagian={b} nomor={i + 1} />
          ))}
        </div>
      </div>
    </div>
  );
}
