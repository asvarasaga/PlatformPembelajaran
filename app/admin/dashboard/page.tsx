"use client";

import { useState, useEffect } from "react";
import MenuSamping from "@/components/menu-samping";
import { BookOpen, Code, ClipboardList, Users, Inbox, BarChart3, GraduationCap, Settings, UserCog } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { SUPERADMIN_NAMA } from "@/lib/superadmin";


export default function DashboardPage() {
  const [topicsCount, setTopicsCount] = useState(0);
  const [siswaCount, setSiswaCount] = useState(0);
  const [praktikCount, setPraktikCount] = useState(0);
  const [tugasCount, setTugasCount] = useState(0);
  const [namaGuru, setNamaGuru] = useState<string | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const topicsSnap = await getDocs(collection(db, "topics"));
        setTopicsCount(topicsSnap.size);

        const siswaSnap = await getDocs(collection(db, "murid"));
        setSiswaCount(siswaSnap.size);

        const praktikSnap = await getDocs(collection(db, "latihan"));
        setPraktikCount(praktikSnap.size);

        const tugasSnap = await getDocs(collection(db, "tugas"));
        setTugasCount(tugasSnap.size);
      } catch (err) {
        console.error("Error fetching counts from Firestore:", err);
      }
    };

    fetchCounts();

    
    setNamaGuru(localStorage.getItem("namaGuru"));

    // Tentukan apakah user superadmin berdasarkan beberapa kemungkinan key di localStorage
    const role = localStorage.getItem("role");
    const isSuper =
      role === "superadmin" ||
      localStorage.getItem("isSuperAdmin") === "true" ||
      localStorage.getItem("namaGuru") === SUPERADMIN_NAMA;
    setIsSuperAdmin(Boolean(isSuper));
    
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("isGuru");
    localStorage.removeItem("lastActivity")
    localStorage.removeItem("namaGuru");
    window.location.href = "/login"; // redirect ke login
  };

  return (
    <div className="flex min-h-screen md:h-screen bg-warna3">
      <MenuSamping
        onLogout={handleLogout}
        items={[
          { href: "/admin/teori", label: "Kelola Teori", icon: BookOpen },
          { href: "/admin/latihan", label: "Kelola Praktik", icon: Code },
          { href: "/admin/tugas", label: "Kelola Tugas", icon: ClipboardList },
          { href: "/admin/murid", label: "Kelola Siswa", icon: Users },
          { href: "/admin/jawaban", label: "Pengumpulan Tugas", icon: Inbox },
          { href: "/admin/progress", label: "Progress Latihan", icon: BarChart3 },
          { href: "/siswa/dashboard", label: "Ke dashboard siswa", icon: GraduationCap },
          { href: "/admin/pengaturan", label: "Pengaturan", icon: Settings },
          ...(isSuperAdmin
            ? [{ href: "/admin/akun", label: "Kelola akun Guru", icon: UserCog }]
            : []),
        ]}
      />

      {/* Main content */}
      <main className="flex-1 min-w-0 p-4 md:p-8 overflow-y-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-6 break-words">Selamat Datang, {namaGuru}!</h1>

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
              <CardTitle>Jumlah topik latihan</CardTitle>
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

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Jumlah siswa</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{siswaCount}</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
