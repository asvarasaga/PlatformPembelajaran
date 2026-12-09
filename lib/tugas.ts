// Jenis soal pada Lembar Tugas, mengikuti bentuk isian pada jobsheet.
// Data lama (hanya question + answer) otomatis dianggap jenis "isian".
// Catatan Firestore: array tidak boleh berisi array, jadi baris tabel disimpan sebagai { cells: [] }
// dan jawaban tabel/daftar periksa disimpan sebagai string JSON.

export type JenisSoal = "petunjuk" | "isian" | "pilihan" | "tabel" | "centang";

export interface Question {
  type?: JenisSoal;
  question: string; // teks soal / judul tabel / isi petunjuk
  answer: string; // kunci jawaban (isian, pilihan); kosong untuk jenis lain
  options?: string[]; // pilihan ganda
  columns?: string[]; // tabel
  rows?: { cells: string[] }[]; // tabel: sel kosong = diisi siswa
  items?: string[]; // daftar periksa
  code?: string; // petunjuk: contoh program
  img?: string; // petunjuk: URL gambar
}

export const JENIS_SOAL: { id: JenisSoal; label: string }[] = [
  { id: "petunjuk", label: "Petunjuk / Bagian (tanpa jawaban)" },
  { id: "isian", label: "Isian / Uraian" },
  { id: "pilihan", label: "Pilihan Ganda / Benar-Salah" },
  { id: "tabel", label: "Tabel Isian" },
  { id: "centang", label: "Daftar Periksa (✓)" },
];

export const jenisOf = (q: Question): JenisSoal => q.type || "isian";

export const butuhJawaban = (q: Question) => jenisOf(q) !== "petunjuk";

// Nomor soal hanya dihitung untuk soal yang perlu dijawab
export function nomorSoal(questions: Question[]): (number | null)[] {
  let n = 0;
  return questions.map((q) => (butuhJawaban(q) ? ++n : null));
}

export type JawabanTabel = string[][];
export interface JawabanCentang {
  c: boolean[];
  n: string[];
}

function parse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const bacaTabel = (q: Question, raw?: string): JawabanTabel => {
  const grid = parse<JawabanTabel>(raw, []);
  return (q.rows || []).map((r, i) => r.cells.map((_, j) => grid[i]?.[j] ?? ""));
};

export const bacaCentang = (q: Question, raw?: string): JawabanCentang => {
  const v = parse<JawabanCentang>(raw, { c: [], n: [] });
  const len = (q.items || []).length;
  return {
    c: Array.from({ length: len }, (_, i) => !!v.c?.[i]),
    n: Array.from({ length: len }, (_, i) => v.n?.[i] ?? ""),
  };
};

// Hasil koreksi otomatis: true/false bila ada kunci, null bila perlu diperiksa guru
export function koreksi(q: Question, jawaban: string | undefined): boolean | null {
  const jenis = jenisOf(q);
  if ((jenis !== "isian" && jenis !== "pilihan") || !q.answer.trim()) return null;
  return (jawaban || "").trim().toLowerCase() === q.answer.trim().toLowerCase();
}

// Hapus field kosong agar dokumen Firestore tetap rapi (Firestore menolak nilai undefined)
export function bersihkan(q: Question): Question {
  const jenis = jenisOf(q);
  const out: Question = { type: jenis, question: q.question.trim(), answer: (q.answer || "").trim() };
  if (jenis === "pilihan") out.options = (q.options || []).map((o) => o.trim()).filter(Boolean);
  if (jenis === "tabel") {
    out.columns = (q.columns || []).map((c) => c.trim());
    out.rows = (q.rows || []).map((r) => ({ cells: r.cells.map((c) => c.trim()) }));
  }
  if (jenis === "centang") out.items = (q.items || []).map((i) => i.trim()).filter(Boolean);
  if (jenis === "petunjuk") {
    if (q.code?.trim()) out.code = q.code.replace(/\s+$/, "");
    if (q.img?.trim()) out.img = q.img.trim();
  }
  if (jenis !== "isian" && jenis !== "pilihan") out.answer = "";
  return out;
}

// Apakah soal sudah dijawab siswa (dipakai untuk menolak lembar kosong)
export function terisi(q: Question, jawaban: string | undefined): boolean {
  const jenis = jenisOf(q);
  if (jenis === "petunjuk") return true;
  if (jenis === "tabel") {
    const grid = bacaTabel(q, jawaban);
    return (q.rows || []).some((r, i) => r.cells.some((sel, j) => !sel.trim() && grid[i][j].trim()));
  }
  if (jenis === "centang") {
    const v = bacaCentang(q, jawaban);
    return v.c.some(Boolean) || v.n.some((n) => n.trim() !== "");
  }
  return (jawaban || "").trim() !== "";
}

// Nomor soal yang belum dijawab
export function soalKosong(questions: Question[], jawaban: string[] = []): number[] {
  const nomor = nomorSoal(questions);
  return questions.flatMap((q, i) => (nomor[i] !== null && !terisi(q, jawaban[i]) ? [nomor[i] as number] : []));
}
