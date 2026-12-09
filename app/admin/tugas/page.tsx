"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Question, nomorSoal } from "@/lib/tugas";
import SoalView from "@/components/tugas/soal-view";
import SoalEditor from "@/components/tugas/soal-editor";

interface Tugas {
  id: string;
  title: string;
  questions: Question[];
}

export default function AdminTugasPage() {
  const [tugasList, setTugasList] = useState<Tugas[]>([]);
  const [title, setTitle] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editQuestionIndex, setEditQuestionIndex] = useState<number | null>(null);

  useEffect(() => {
    const q = query(collection(db, "tugas"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((d) => {
        const docData = d.data() as any;
        return {
          id: d.id,
          title: docData.title || "",
          questions: docData.questions || [],
        } as Tugas;
      });
      setTugasList(data);
    });
    return unsub;
  }, []);

  const handleAdd = async () => {
    if (!title.trim()) return alert("Judul tugas tidak boleh kosong!");
    try {
      if (editId) {
        await updateDoc(doc(db, "tugas", editId), { title: title.trim() });
      } else {
        await addDoc(collection(db, "tugas"), {
          title: title.trim(),
          questions: [],
          createdAt: serverTimestamp(),
        });
      }
      setTitle("");
      setEditId(null);
    } catch (err) {
      console.error("Error menyimpan tugas:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin ingin menghapus tugas ini?")) return;
    try {
      await deleteDoc(doc(db, "tugas", id));
    } catch (err) {
      console.error("Error menghapus tugas:", err);
    }
  };

  // Semua perubahan soal menulis ulang array questions (urutan soal penting, seperti di jobsheet)
  const simpanSoal = async (id: string, ubah: (qs: Question[]) => Question[]) => {
    const tugas = tugasList.find((t) => t.id === id);
    if (!tugas) return;
    try {
      await updateDoc(doc(db, "tugas", id), { questions: ubah([...tugas.questions]) });
    } catch (err) {
      console.error("Error menyimpan pertanyaan:", err);
    }
  };

  const handleAddQuestion = (id: string, q: Question) => simpanSoal(id, (qs) => [...qs, q]);

  const handleUpdateQuestion = async (id: string, q: Question) => {
    if (editQuestionIndex === null) return;
    const index = editQuestionIndex;
    await simpanSoal(id, (qs) => qs.map((lama, i) => (i === index ? q : lama)));
    setEditQuestionIndex(null);
  };

  const handleMoveQuestion = (id: string, index: number, arah: -1 | 1) =>
    simpanSoal(id, (qs) => {
      const tujuan = index + arah;
      if (tujuan < 0 || tujuan >= qs.length) return qs;
      [qs[index], qs[tujuan]] = [qs[tujuan], qs[index]];
      return qs;
    });

  const handleDeleteQuestion = async (id: string, index: number) => {
    if (!confirm("Hapus soal ini?")) return;
    await simpanSoal(id, (qs) => qs.filter((_, i) => i !== index));
    // kalau sedang edit pertanyaan yang dihapus → reset state
    if (editQuestionIndex === index) setEditQuestionIndex(null);
  };

  const tugasAktif = tugasList.find((t) => t.id === editId);

  return (
    <div className="flex flex-col md:flex-row min-h-screen md:h-screen bg-warna3">
      {/* Sidebar daftar tugas */}
      <div className="w-full md:w-72 shrink-0 max-h-72 md:max-h-none bg-warna5 p-4 rounded-xl shadow-lg overflow-y-auto">
        <h1 className="text-2xl font-bold mb-4">Daftar Tugas</h1>
        {tugasList.length === 0 && <p>Belum ada tugas. Silahkan tambah tugas baru!</p>}
        <ul className="space-y-3">
          {tugasList.map((item) => (
            <li
              key={item.id}
              className={`p-4 rounded-lg shadow cursor-pointer transition-colors group ${
                editId === item.id
                  ? "bg-warna4 border-2 border-warna1"
                  : "bg-warna1 hover:bg-warna2"
              }`}
              onClick={() => {
                setEditId(item.id);
                setTitle(item.title);
                setEditQuestionIndex(null);
              }}
            >
              <h3 className=" rounded-md font-semibold">
                  {String(item.title || "")
                    .split("|")
                    .map((part: string, i: number) => {
                      // warna default per bagian (saat tidak aktif)
                      const colors = ["text-foreground text-lg group-hover:text-background"];

                      let base = "cursor-pointer transition-colors duration-300 ";

                      if (editId === item.id) {
                        // kalau card ini aktif
                        if (i === 0) {
                          base += "text-background text-xl font-bold";
                        } else {
                          base += "text-warna2";
                        }
                      } else {
                        // kalau card ini tidak aktif → pakai warna sesuai index
                        base += colors[i] || "text-foreground group-hover:text-background";
                      }

                      return (
                        <span key={i} className={base}>
                          {part.trim()}{" "}
                        </span>
                      );
                    })}
                </h3>
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(item.id);
                  setEditId(null);
                  setTitle("");

                }}
                className="bg-warna6 text-background hover:bg-warna1 mt-2"
              >
                Hapus
              </Button>
            </li>
          ))}
        </ul>
      </div>

      {/* Form kanan */}
      <main className="flex-1 min-w-0 p-4 md:p-6 overflow-y-auto">
        <div className="bg-warna5 p-6 rounded-xl shadow-lg w-full">
          <h1 className="text-2xl font-bold mb-4">
            {editId ? "Edit Tugas" : "Tambah Tugas Baru"}
          </h1>

          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Masukkan judul tugas..."
            className="mb-4 bg-background"
          />

          <div className="flex gap-2 mb-4">
            <Button onClick={handleAdd} className="bg-warna1 text-background">
              {editId ? "Update Judul" : "Tambah Tugas"}
            </Button>
            {editId && (
              <Button
                variant="secondary"
                onClick={() => {
                  setEditId(null);
                  setTitle("");
                  setEditQuestionIndex(null);
                }}
              >
                Batal
              </Button>
            )}
          </div>

          {/* Form pertanyaan */}
          {tugasAktif && (
            <ul className="mb-3 space-y-3 pt-2 pb-2">
              {(() => {
                const nomor = nomorSoal(tugasAktif.questions);
                return tugasAktif.questions.map((q, i) => (
                  <li
                    key={i}
                    className={`flex items-start gap-2 rounded-lg bg-background p-3 ${
                      i === editQuestionIndex ? "border-2 border-warna1" : "border border-warna4/20"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <SoalView q={q} nomor={nomor[i]} tampilKunci />
                    </div>
                    <div className="flex flex-col gap-1 border-l pl-2 border-foreground/30">
                      <div className="flex gap-1">
                        <Button size="sm" variant="secondary" title="Naikkan" disabled={i === 0}
                          onClick={() => handleMoveQuestion(tugasAktif.id, i, -1)}>↑</Button>
                        <Button size="sm" variant="secondary" title="Turunkan" disabled={i === tugasAktif.questions.length - 1}
                          onClick={() => handleMoveQuestion(tugasAktif.id, i, 1)}>↓</Button>
                      </div>
                      <Button size="sm" onClick={() => setEditQuestionIndex(i)}>Edit</Button>
                      <Button size="sm" className="text-background bg-warna6"
                        onClick={() => handleDeleteQuestion(tugasAktif.id, i)}>Hapus</Button>
                    </div>
                  </li>
                ));
              })()}
            </ul>
          )}

          {tugasAktif &&
            (editQuestionIndex !== null && tugasAktif.questions[editQuestionIndex] ? (
              <SoalEditor
                key={`edit-${editQuestionIndex}`}
                awal={tugasAktif.questions[editQuestionIndex]}
                judul="Edit Soal"
                labelSimpan="Update"
                onSimpan={(q) => handleUpdateQuestion(tugasAktif.id, q)}
                onBatal={() => setEditQuestionIndex(null)}
              />
            ) : (
              <SoalEditor
                key={`baru-${tugasAktif.id}`}
                judul="Tambah Soal Baru"
                labelSimpan="Tambah"
                onSimpan={(q) => handleAddQuestion(tugasAktif.id, q)}
              />
            ))}
        </div> 
      </main>
    </div>
  );
}
