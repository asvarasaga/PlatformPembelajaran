"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import MenuSamping from "@/components/menu-samping";
import { BookOpen, Code, ClipboardList, Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

export default function DashboardSiswaPage() {
  const [topicsCount, setTopicsCount] = useState(0);
  const [praktikCount, setPraktikCount] = useState(0);
  const [tugasCount, setTugasCount] = useState(0);
  const [namaSiswa, setNamaSiswa] = useState("");
  const [isGuru, setIsGuru] = useState<boolean>(false); // untuk proteksi tombol

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const topicsSnap = await getDocs(collection(db, "topics"));
        setTopicsCount(topicsSnap.size);

        const praktikSnap = await getDocs(collection(db, "latihan"));
        setPraktikCount(praktikSnap.size);

        const tugasSnap = await getDocs(collection(db, "tugas"));
        setTugasCount(tugasSnap.size);
      } catch (err) {
        console.error("Error ambil data Firestore:", err);
      }
    };

    fetchCounts();

    // nama siswa tetap dari localStorage (saat login disimpan)
    const savedNama = localStorage.getItem("namaSiswa");
    const state = localStorage.getItem("isGuru") === "true";
    setIsGuru(state);

    if (savedNama) setNamaSiswa(savedNama);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("isSiswa");
    localStorage.removeItem("namaSiswa");
    localStorage.removeItem("nomorSiswa");
    localStorage.removeItem("lastActivity");
    window.location.href = "/login";
  };

  return (
    <div className="flex min-h-screen md:h-screen bg-warna3">
      <MenuSamping
        onLogout={handleLogout}
        items={[
          { href: "/siswa/teori", label: "Lihat Teori", icon: BookOpen },
          { href: "/siswa/latihan", label: "Latihan Praktik", icon: Code },
          { href: "/siswa/tugas", label: "Lembar Tugas", icon: ClipboardList },
          ...(!isGuru
            ? [{ href: "/siswa/pengaturan", label: "Pengaturan", icon: Settings }]
            : []),
        ]}
      />

      {/* Main content */}
      <main className="flex-1 min-w-0 p-4 md:p-8 overflow-y-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-6 break-words">Selamat Datang, {namaSiswa}!</h1>

        {/* Cards Statistik */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Jumlah Topik Teori</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{topicsCount}</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Jumlah Latihan Praktik</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{praktikCount}</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Jumlah Lembar Tugas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{tugasCount}</p>
            </CardContent>
          </Card>
        </div>

        {/* petunjuk singkat bagi siswa */}
        <div className="mt-6 rounded-xl bg-background p-4 md:p-6 shadow-lg">
          <h2 className="text-lg font-bold mb-2">Cara memulai</h2>
          <ol className="list-decimal pl-5 space-y-1">
            <li>Baca materi pada <b>Lihat Teori</b> (Modul I–VI mendukung Jobsheet 1–6).</li>
            <li>Ketik ulang contoh program pada <b>Latihan Praktik</b>, lalu tekan <b>Kirim Latihan</b>.</li>
            <li>Kerjakan <b>Lembar Tugas</b> sesuai jobsheet, lalu tekan <b>Kirim Jawaban</b>.</li>
          </ol>
          <p className="mt-3 text-sm">
            Butuh bantuan? Buka{" "}
            <Link href="/panduan" className="font-semibold text-warna1 underline">
              Panduan
            </Link>{" "}
            (juga ada tombolnya di bagian atas halaman), termasuk bagian Mengatasi Kendala.
          </p>
        </div>
      </main>
    </div>
  );
}
