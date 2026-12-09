"use client";

import DaftarLipat from "@/components/daftar-lipat";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Question, nomorSoal, soalKosong } from "@/lib/tugas";
import SoalView from "@/components/tugas/soal-view";

interface Tugas {
  id: string;
  title: string;
  questions: Question[];
}

export default function MuridTugasPage() {
  const [tugasList, setTugasList] = useState<Tugas[]>([]);
  const [selected, setSelected] = useState<Tugas | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [namaSiswa, setNamaSiswa] = useState<string>("");
  const [nomorSiswa, setNomorSiswa] = useState<string>("");
  const [isGuru, setIsGuru] = useState<boolean>(false); // untuk proteksi tombol
  // 🔹 simpan jawaban siswa (idTugas -> array jawaban)
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [jawabanId, setJawabanId] = useState<string | null>(null);
  const [nilaiGuru, setNilaiGuru] = useState<number | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState<{ jenis: "ok" | "galat"; teks: string } | null>(null);

  useEffect(() => {
    const nama = localStorage.getItem("namaSiswa") || "";
    const nomor = localStorage.getItem("nomorSiswa") || "";
    const state = localStorage.getItem("isGuru") === "true";
    setNamaSiswa(nama);
    setNomorSiswa(nomor);
    setIsGuru(state);
  }, []);

  // 🔹 Ambil data tugas dari Firestore
  useEffect(() => {
  const fetchTugas = async () => {
    try {
      // urutkan berdasarkan createdAt paling lama
      const q = query(collection(db, "tugas"), orderBy("createdAt", "asc"));
      const snap = await getDocs(q);
      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Tugas[];
      
      setTugasList(data);
      if (data.length > 0) setSelected(data[0]);
    } catch (err) {
      console.error("Gagal ambil tugas:", err);
    }
  };

  fetchTugas();
}, []);

  // 🔹 Cek apakah siswa sudah pernah mengisi jawaban
  useEffect(() => {
  let batal = false;
  const fetchJawabanSiswa = async () => {
    if (!selected || !namaSiswa || !nomorSiswa) return;
    setPesan(null);

    try {
      const q = query(
        collection(db, "jawaban"),
        where("tugasId", "==", selected.id),
        where("namaSiswa", "==", namaSiswa),
        where("nomorSiswa", "==", nomorSiswa)
      );
      const snap = await getDocs(q);
      if (batal) return;

      if (!snap.empty) {
        const docRef = snap.docs[0];
        const docData = docRef.data();

        // ✅ pastikan struktur sesuai { [tugasId]: string[] }
        setAnswers({
          [selected.id]: docData.answers[selected.id] || [],
        });

        setJawabanId(docRef.id);
        setNilaiGuru(typeof docData.nilai === "number" ? docData.nilai : null);
        setIsSubmitted(true);
      } else {
        setAnswers({
          [selected.id]: new Array(selected.questions.length).fill(""),
        });
        setJawabanId(null);
        setNilaiGuru(null);
        setIsSubmitted(false);
      }
    } catch (err) {
      console.error("Gagal cek jawaban siswa:", err);
    }
  };

  fetchJawabanSiswa();
  return () => {
    batal = true;
  };
}, [selected, namaSiswa, nomorSiswa]);


  const handleAnswerChange = (index: number, value: string) => {
    if (!selected) return;
    setAnswers((prev) => {
      const current = prev[selected.id] || [];
      const newAnswers = [...current];
      newAnswers[index] = value;
      return { ...prev, [selected.id]: newAnswers };
    });
  };

  // 🔹 Submit jawaban ke Firestore
  // Lembar kosong ditolak; isi jawaban, identitas, dan status ditulis dalam satu operasi,
  // dan status "Sudah dikirim" baru tampil setelah penulisan berhasil.
  const handleSubmit = async () => {
    if (!selected || menyimpan) return;
    if (!namaSiswa || !nomorSiswa) {
      setPesan({ jenis: "galat", teks: "Identitas siswa tidak ditemukan. Silakan login ulang." });
      return;
    }

    const isian = answers[selected.id] || [];
    const kosong = soalKosong(selected.questions, isian);
    const total = nomorSoal(selected.questions).filter((n) => n !== null).length;
    if (total > 0 && kosong.length === total) {
      setPesan({ jenis: "galat", teks: "Lembar tugas masih kosong. Isi jawaban terlebih dahulu sebelum mengirim." });
      return;
    }
    if (
      kosong.length > 0 &&
      !confirm(`Soal nomor ${kosong.join(", ")} belum diisi. Tetap kirim jawaban?`)
    )
      return;

    setMenyimpan(true);
    setPesan(null);
    const data = {
      tugasId: selected.id,
      namaSiswa,
      nomorSiswa,
      answers: { [selected.id]: isian },
      status: "terkumpul",
      updatedAt: new Date(),
    };

    try {
      let id = jawabanId;
      if (!id) {
        // cek lagi agar tidak terbentuk dua dokumen untuk tugas yang sama
        const ada = await getDocs(
          query(
            collection(db, "jawaban"),
            where("tugasId", "==", selected.id),
            where("namaSiswa", "==", namaSiswa),
            where("nomorSiswa", "==", nomorSiswa)
          )
        );
        if (!ada.empty) id = ada.docs[0].id;
      }

      if (id) {
        await updateDoc(doc(db, "jawaban", id), data);
      } else {
        const ref = await addDoc(collection(db, "jawaban"), { ...data, createdAt: new Date() });
        id = ref.id;
      }

      setJawabanId(id);
      setIsSubmitted(true);
      setPesan({ jenis: "ok", teks: "Jawaban berhasil dikirim." });
    } catch (err) {
      console.error("Gagal simpan jawaban:", err);
      setPesan({
        jenis: "galat",
        teks: "Jawaban gagal dikirim. Periksa koneksi internet lalu tekan Kirim Jawaban lagi.",
      });
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar daftar tugas */}
        <div className="w-full md:w-64 shrink-0 bg-warna5 p-4 rounded-lg shadow">
          <DaftarLipat judul="Daftar Tugas" terpilih={selected?.title}>
          <ul className="space-y-2">
            {tugasList.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Belum ada tugas. Silakan hubungi guru.
              </p>
            ) : (
              tugasList.map((t) => (
                <li
                  key={t.id}
                  className={`p-2 rounded cursor-pointer ${
                    selected?.id === t.id
                      ? "bg-warna4 text-background font-bold text-lg border-2 border-warna1"
                      : "bg-warna1 hover:bg-warna2 text-lg"
                  }`}
                  onClick={() => setSelected(t)}
                >
                  {t.title}
                </li>
              ))
            )}
          </ul>
          </DaftarLipat>
        </div>

        {/* Detail tugas */}
        <div className="flex-1 min-w-0 bg-warna5 p-4 rounded-lg shadow">
          {selected ? (
            <>
              <h2 className="text-xl font-bold mb-1">{selected.title}</h2>
              {!isGuru && (
                <p className="mb-3 text-sm font-semibold">
                  Status:{" "}
                  {jawabanId ? (
                    <span className="text-warna2">
                      Sudah dikirim · {nilaiGuru !== null ? `Nilai: ${nilaiGuru}` : "Belum dinilai guru"}
                    </span>
                  ) : (
                    <span className="text-warna1">Belum dikirim</span>
                  )}
                </p>
              )}
              <div className="space-y-5">
                {(() => {
                  const nomor = nomorSoal(selected.questions);
                  return selected.questions.map((q, i) => (
                    <SoalView
                      key={i}
                      q={q}
                      nomor={nomor[i]}
                      value={answers[selected.id]?.[i]}
                      onChange={isSubmitted ? undefined : (v) => handleAnswerChange(i, v)}
                    />
                  ));
                })()}
              </div>

              {/* tampilkan tombol hanya jika bukan guru */}
          {!isGuru && (
            isSubmitted ? (
              <Button
                onClick={() => setIsSubmitted(false)}
                className="mt-4 bg-warna6 text-background hover:bg-warna1"
              >
                Edit Jawaban
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={menyimpan}
                className="mt-4 bg-warna6 text-background hover:bg-warna1 disabled:opacity-60"
              >
                {menyimpan ? "Mengirim..." : "Kirim Jawaban"}
              </Button>
            )
          )}

              {pesan && (
                <p
                  role="status"
                  className={`mt-3 rounded p-2 text-sm font-semibold ${
                    pesan.jenis === "ok" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                  }`}
                >
                  {pesan.teks}
                </p>
              )}
            </>
          ) : (
            <p>Pilih salah satu tugas untuk melihat pertanyaan.</p>
          )}
        </div>
      </div>
    </div>
  );
}
