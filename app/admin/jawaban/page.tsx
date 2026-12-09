"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, deleteDoc, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Question, nomorSoal, soalKosong } from "@/lib/tugas";
import SoalView from "@/components/tugas/soal-view";

interface Tugas {
  id: string;
  title: string;
  questions: Question[];
}

interface JawabanSiswa {
  id: string;
  tugasId: string;
  namaSiswa: string;
  nomorSiswa: string; // masih string
  answers: Record<string, string[]>;
  nilai?: number; // nilai dari guru (0–100), disimpan di dokumen jawaban
  createdAt?: Date;
  updatedAt?: Date;
}

export default function JawabanSiswaPage() {
  const [tugasList, setTugasList] = useState<Tugas[]>([]);
  const [selected, setSelected] = useState<Tugas | null>(null);
  const [jawabanList, setJawabanList] = useState<JawabanSiswa[]>([]);
  const [selectedJawaban, setSelectedJawaban] = useState<JawabanSiswa | null>(null);
  const [nilai, setNilai] = useState("");

  const pilihJawaban = (j: JawabanSiswa | null) => {
    setSelectedJawaban(j);
    setNilai(j?.nilai !== undefined ? String(j.nilai) : "");
  };

  const simpanNilai = async () => {
    if (!selectedJawaban) return;
    const angka = Number(nilai);
    if (nilai.trim() === "" || !Number.isFinite(angka) || angka < 0 || angka > 100) {
      return alert("Nilai harus berupa angka 0–100.");
    }
    try {
      await updateDoc(doc(db, "jawaban", selectedJawaban.id), { nilai: angka, dinilaiAt: new Date() });
      const baru = { ...selectedJawaban, nilai: angka };
      setSelectedJawaban(baru);
      setJawabanList((list) => list.map((j) => (j.id === baru.id ? baru : j)));
      alert("Nilai berhasil disimpan!");
    } catch (err) {
      console.error("Gagal simpan nilai:", err);
      alert("Terjadi kesalahan saat menyimpan nilai.");
    }
  };

  // Hapus kiriman agar status siswa kembali "Belum dikirim" dan siswa dapat mengisi ulang
  // (misalnya lembar terkirim kosong atau salah tugas).
  const kembalikanKeSiswa = async () => {
    if (!selectedJawaban) return;
    if (
      !confirm(
        `Kembalikan tugas ke ${selectedJawaban.namaSiswa}? Jawaban dan nilai yang tersimpan akan dihapus, dan siswa harus mengisi serta mengirim ulang.`
      )
    )
      return;
    try {
      await deleteDoc(doc(db, "jawaban", selectedJawaban.id));
      setJawabanList((list) => list.filter((j) => j.id !== selectedJawaban.id));
      pilihJawaban(null);
      alert("Tugas dikembalikan. Status siswa kembali menjadi Belum dikirim.");
    } catch (err) {
      console.error("Gagal mengembalikan tugas:", err);
      alert("Terjadi kesalahan saat mengembalikan tugas.");
    }
  };

  // 🔹 ambil daftar tugas
  useEffect(() => {
    const fetchTugas = async () => {
      const snap = await getDocs(collection(db, "tugas"));
      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Tugas[];
      setTugasList(data);
    };
    fetchTugas();
  }, []);

  // 🔹 ambil jawaban siswa untuk tugas terpilih
  useEffect(() => {
    const fetchJawaban = async () => {
      if (!selected) return;
      const q = query(collection(db, "jawaban"), where("tugasId", "==", selected.id));
      const snap = await getDocs(q);
      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as JawabanSiswa[];

      // sort manual berdasarkan nomor (parse ke number)
      data.sort((a, b) => Number(a.nomorSiswa) - Number(b.nomorSiswa));

      setJawabanList(data);
      pilihJawaban(null);
    };
    fetchJawaban();
  }, [selected]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Jawaban Siswa</h1>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar daftar tugas */}
        <div className="w-full md:w-64 shrink-0 bg-warna5 p-4 rounded-lg shadow">
          <h2 className="font-bold mb-2">Daftar Tugas</h2>
          {tugasList.length === 0 && <a href="/admin/tugas" className="text-warna6">
          Belum ada tugas, silahkan isi di sini!</a>}
          <ul className="space-y-2">
            {tugasList.map((t) => (
              <li
                key={t.id}
                className={`p-2 rounded cursor-pointer ${
                  selected?.id === t.id
                    ? "bg-warna4 border-warna1 border-2 text-background font-bold"
                    : "bg-warna1 hover:bg-warna2"
                }`}
                onClick={() => setSelected(t)}
              >
                {t.title}
              </li>
            ))}
          </ul>
        </div>

        {/* Jawaban siswa */}
        <div className="flex-1 min-w-0 bg-warna5 p-4 rounded-lg shadow">
          {selected ? (
            <>
              <h2 className="text-xl font-bold mb-4">
                Jawaban untuk: {selected.title}
              </h2>

              {!selectedJawaban ? (
                <ul className="space-y-2">
                  {jawabanList.length === 0 && <p className="">Belum ada yang menyelesaikan tugas ini!</p>}
                  {jawabanList.map((j) => (
                    <li
                      key={j.id}
                      className="flex items-center justify-between p-3 bg-warna1 rounded cursor-pointer hover:bg-warna2"
                      onClick={() => pilihJawaban(j)}
                    >
                      <p className="font-semibold">
                        {j.namaSiswa} ({j.nomorSiswa})
                      </p>
                      <span className="flex flex-wrap justify-end gap-2">
                        {(() => {
                          const kosong = soalKosong(selected.questions, j.answers?.[selected.id]);
                          const total = nomorSoal(selected.questions).filter((n) => n !== null).length;
                          if (kosong.length === total)
                            return (
                              <span className="rounded bg-warna6 px-2 py-0.5 text-sm font-semibold text-background">
                                Lembar kosong
                              </span>
                            );
                          if (kosong.length > 0)
                            return (
                              <span className="rounded bg-background px-2 py-0.5 text-sm font-semibold text-warna6">
                                {kosong.length} soal belum diisi
                              </span>
                            );
                          return null;
                        })()}
                        <span className="rounded bg-background px-2 py-0.5 text-sm font-semibold text-warna4">
                          {j.nilai !== undefined ? `Nilai: ${j.nilai}` : "Belum dinilai"}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div>
                  <Button
                    className="mb-4 bg-warna6 text-white"
                    onClick={() => pilihJawaban(null)}
                  >
                    ← Kembali
                  </Button>

                  <h3 className="text-lg font-bold mb-3">
                    {selectedJawaban.namaSiswa} ({selectedJawaban.nomorSiswa})
                  </h3>

                  {/* hijau = sesuai kunci, merah = tidak sesuai; tabel, daftar periksa, dan uraian tanpa kunci diperiksa guru */}
                  <div className="space-y-4">
                    {(() => {
                      const nomor = nomorSoal(selected.questions);
                      return selected.questions.map((q, i) => (
                        <div key={i} className="bg-warna3 w-full rounded p-2">
                          <SoalView
                            q={q}
                            nomor={nomor[i]}
                            value={selectedJawaban.answers?.[selected.id]?.[i]}
                            tampilKunci
                          />
                        </div>
                      ));
                    })()}
                  </div>

                  {/* nilai guru disimpan bersama jawaban siswa */}
                  <div className="mt-6 flex flex-wrap items-end gap-3 rounded-lg border-2 border-warna2 bg-background p-4">
                    <label className="flex flex-col text-sm font-semibold">
                      Nilai (0–100)
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={nilai}
                        onChange={(e) => setNilai(e.target.value)}
                        className="mt-1 w-32 rounded border p-2 text-lg"
                      />
                    </label>
                    <Button onClick={simpanNilai} className="bg-warna1 text-background">
                      Simpan Nilai
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      {selectedJawaban.nilai !== undefined ? `Tersimpan: ${selectedJawaban.nilai}` : "Belum dinilai"}
                    </span>
                  </div>

                  <div className="mt-4 rounded-lg border-2 border-warna6 bg-background p-4">
                    <p className="mb-2 text-sm">
                      Lembar kosong atau salah kirim? Kembalikan tugas agar siswa dapat mengisi dan mengirim ulang.
                    </p>
                    <Button onClick={kembalikanKeSiswa} className="bg-warna6 text-background hover:bg-warna7">
                      Kembalikan ke Siswa
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <p>Pilih tugas untuk melihat jawaban siswa.</p>
          )}
        </div>
      </div>
    </div>
  );
}
