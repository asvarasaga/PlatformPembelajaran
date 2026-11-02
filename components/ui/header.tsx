"use client";

import Link from "next/link";
import { Button } from "./button";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Header() {
  const router = useRouter();
  const [role, setRole] = useState<"admin" | "siswa" | null>(null);

  const checkRole = () => {
    const isGuru = localStorage.getItem("isGuru") === "true";
    const isSiswa = localStorage.getItem("isSiswa") === "true";

    if (isGuru) setRole("admin");
    else if (isSiswa) setRole("siswa");
    else setRole(null);
  };

  useEffect(() => {
    checkRole();
    window.addEventListener("loginChange", checkRole);
    return () => window.removeEventListener("loginChange", checkRole);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("isGuru");
    localStorage.removeItem("isSiswa");
    localStorage.removeItem("username");
    localStorage.removeItem("namaGuru");
    localStorage.removeItem("namaSiswa");
    localStorage.removeItem("nomorSiswa");
    localStorage.removeItem("lastActivity");
    window.dispatchEvent(new Event("loginChange"));
    router.push("/");
  };

  return (
    <header className="border-b border-border bg-warna1 flex p-4 justify-between items-center">
      <div className="flex items-center gap-4">
        <img src="/LOGO_UNY.png" alt="logo" className="h-16 w-16" />
        {/* Home di atas, Kembali | Panduan di bawah; tinggi total (24 + 4 + 32 px) tidak melebihi logo 64 px */}
        <div className="flex flex-col items-start gap-1">
          {role && (
            <Link href="/" title="Halaman utama">
              <img src="/home.png" alt="home" className="h-6 w-6" />
            </Link>
          )}
          <div className="flex gap-2">
            {role && (
              <Button size="sm" onClick={() => router.back()}>
                ← Kembali
              </Button>
            )}
            <Link href="/panduan">
              <Button size="sm">Panduan</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        {role ? (
          <Button onClick={handleLogout} className="flex gap-3">
            Logout
          </Button>
        ) : (
          <Link href="/login">
            <Button>Login</Button>
          </Link>
        )}
      </div>
    </header>
  );
}
