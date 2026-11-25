"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Question, JenisSoal, JENIS_SOAL, jenisOf, bersihkan } from "@/lib/tugas";
import SoalView from "./soal-view";

// Isian form disimpan sebagai teks biasa agar mudah diketik guru:
// pilihan & daftar periksa = satu baris per item, tabel = sel dipisah tanda |
interface Form {
  type: JenisSoal;
  question: string;
  answer: string;
  opsi: string;
  kolom: string;
  baris: string;
  item: string;
  code: string;
  img: string;
}

const keForm = (q?: Question): Form => ({
  type: q ? jenisOf(q) : "isian",
  question: q?.question || "",
  answer: q?.answer || "",
  opsi: (q?.options || []).join("\n"),
  kolom: (q?.columns || []).join(" | "),
  baris: (q?.rows || []).map((r) => r.cells.join(" | ")).join("\n"),
  item: (q?.items || []).join("\n"),
  code: q?.code || "",
  img: q?.img || "",
});

const pisahBaris = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

function dariForm(f: Form): Question {
  const columns = f.kolom.split("|").map((c) => c.trim());
  return bersihkan({
    type: f.type,
    question: f.question,
    answer: f.answer,
    options: pisahBaris(f.opsi),
    columns,
    // setiap baris disamakan panjangnya dengan jumlah kolom
    rows: pisahBaris(f.baris).map((l) => {
      const cells = l.split("|").map((c) => c.trim());
      return { cells: columns.map((_, j) => cells[j] ?? "") };
    }),
    items: pisahBaris(f.item),
    code: f.code,
    img: f.img,
  });
}

function periksa(q: Question): string | null {
  const jenis = jenisOf(q);
  if (!q.question) return jenis === "tabel" ? "Judul tabel tidak boleh kosong!" : "Teks soal tidak boleh kosong!";
  if (jenis === "pilihan") {
    if ((q.options || []).length < 2) return "Pilihan jawaban minimal 2!";
    if (q.answer && !q.options!.includes(q.answer)) return "Kunci jawaban harus salah satu pilihan.";
  }
  if (jenis === "tabel") {
    if ((q.columns || []).filter(Boolean).length === 0) return "Isi nama kolom tabel!";
    if ((q.rows || []).length === 0) return "Isi minimal satu baris tabel!";
  }
  if (jenis === "centang" && (q.items || []).length === 0) return "Isi minimal satu langkah pemeriksaan!";
  return null;
}

interface Props {
  awal?: Question;
  judul: string;
  labelSimpan: string;
  onSimpan: (q: Question) => void;
  onBatal?: () => void;
}

export default function SoalEditor({ awal, judul, labelSimpan, onSimpan, onBatal }: Props) {
  const [f, setF] = useState<Form>(() => keForm(awal));
  const set = (k: keyof Form, v: string) => setF((prev) => ({ ...prev, [k]: v }));
  const hasil = dariForm(f);
  const area = "mb-2 w-full rounded border bg-background p-2 text-sm";

  const simpan = () => {
    const err = periksa(hasil);
    if (err) return alert(err);
    onSimpan(hasil);
    if (!awal) setF((prev) => ({ ...keForm(), type: prev.type }));
  };

  return (
    <div className="mt-4 p-4 border rounded-lg bg-warna3">
      <h3 className="font-bold mb-2">{judul}</h3>

      <label className="text-sm font-semibold">Jenis soal</label>
      <select
        className="mb-3 block w-full rounded border bg-background p-2"
        value={f.type}
        onChange={(e) => set("type", e.target.value)}
      >
        {JENIS_SOAL.map((j) => (
          <option key={j.id} value={j.id}>
            {j.label}
          </option>
        ))}
      </select>

      <label className="text-sm font-semibold">
        {f.type === "petunjuk" ? "Teks petunjuk / judul bagian" : f.type === "tabel" ? "Judul / perintah tabel" : "Pertanyaan"}
      </label>
      <textarea
        className={area}
        rows={f.type === "petunjuk" ? 3 : 2}
        value={f.question}
        onChange={(e) => set("question", e.target.value)}
        placeholder={
          f.type === "petunjuk"
            ? "Contoh: Bagian 1 – Mengidentifikasi komponen. Amati komponen yang disediakan..."
            : f.type === "tabel"
              ? "Contoh: Tabel 2. Identifikasi komponen"
              : "Tulis pertanyaan..."
        }
      />

      {f.type === "isian" && (
        <Input
          value={f.answer}
          onChange={(e) => set("answer", e.target.value)}
          placeholder="Kunci jawaban (opsional, kosongkan untuk soal uraian/kesimpulan)"
          className="mb-2 bg-background"
        />
      )}

      {f.type === "pilihan" && (
        <>
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold">Pilihan jawaban (satu per baris)</label>
            <Button size="sm" variant="secondary" onClick={() => set("opsi", "Benar\nSalah")}>
              Isi Benar / Salah
            </Button>
          </div>
          <textarea
            className={`${area} mt-1`}
            rows={4}
            value={f.opsi}
            onChange={(e) => set("opsi", e.target.value)}
            placeholder={"Pilihan A\nPilihan B\nPilihan C\nPilihan D"}
          />
          <label className="text-sm font-semibold">Kunci jawaban</label>
          <select
            className="mb-2 block w-full rounded border bg-background p-2"
            value={f.answer}
            onChange={(e) => set("answer", e.target.value)}
          >
            <option value="">— pilih kunci —</option>
            {pisahBaris(f.opsi).map((o, i) => (
              <option key={i} value={o}>
                {String.fromCharCode(97 + i)}. {o}
              </option>
            ))}
          </select>
        </>
      )}

      {f.type === "tabel" && (
        <>
          <label className="text-sm font-semibold">Nama kolom (pisahkan dengan |)</label>
          <Input
            value={f.kolom}
            onChange={(e) => set("kolom", e.target.value)}
            placeholder="No | Komponen | Fungsi | Kelompok | Jenis sinyal"
            className="mb-2 bg-background"
          />
          <label className="text-sm font-semibold">
            Baris tabel (satu baris per garis, sel dipisah |, sel kosong akan diisi siswa)
          </label>
          <textarea
            className={`${area} font-mono`}
            rows={5}
            value={f.baris}
            onChange={(e) => set("baris", e.target.value)}
            placeholder={"1 | ESP32 |  |  | \n2 | Push button |  |  | \n3 | LDR |  |  | "}
          />
        </>
      )}

      {f.type === "centang" && (
        <>
          <label className="text-sm font-semibold">Langkah / pemeriksaan (satu per baris)</label>
          <textarea
            className={area}
            rows={4}
            value={f.item}
            onChange={(e) => set("item", e.target.value)}
            placeholder={"Arduino IDE terpasang dan dapat dibuka.\nPaket esp32 terpasang di Boards Manager."}
          />
        </>
      )}

      {f.type === "petunjuk" && (
        <>
          <label className="text-sm font-semibold">Contoh program (opsional)</label>
          <textarea
            className={`${area} font-mono`}
            rows={4}
            value={f.code}
            onChange={(e) => set("code", e.target.value)}
            placeholder="const int PIN_LED = 2;"
          />
          <Input
            value={f.img}
            onChange={(e) => set("img", e.target.value)}
            placeholder="URL gambar rangkaian (opsional)"
            className="mb-2 bg-background"
          />
        </>
      )}

      {hasil.question && (
        <div className="mb-3 rounded border border-dashed border-warna4/40 bg-warna5 p-3">
          <p className="mb-2 text-xs font-semibold uppercase text-warna2">Pratinjau tampilan siswa</p>
          <SoalView q={hasil} nomor={1} onChange={() => {}} />
        </div>
      )}

      <div className="flex gap-2">
        <Button onClick={simpan}>{labelSimpan}</Button>
        {onBatal && (
          <Button variant="secondary" onClick={onBatal}>
            Batal
          </Button>
        )}
      </div>
    </div>
  );
}
