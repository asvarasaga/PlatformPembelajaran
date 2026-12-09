# Platform Pembelajaran — project notes

Thesis (skripsi) project by Maulana Rizal: *Pengembangan Media Pembelajaran Berbasis Website dengan Sistem Latihan Terkunci di SMK Negeri 3 Yogyakarta*.
The thesis chapters (BAB I–IV .docx) live one folder up, in `skripsijs/`, and are not in this repo.

## What the website is
- Digital labsheet for **Pemrograman Sistem Embedded** (ESP32), for **class XI Teknik Elektronika Industri**, SMK N 3 Yogyakarta.
- Goals from BAB I: access material anytime/anywhere, replace paper labsheets, stop copy-paste habits, practise code before touching hardware (less equipment damage).
- Features that exist: **Teori** (`app/siswa/teori`), **Latihan** (`app/siswa/latihan`), **Tugas** (`app/siswa/tugas`), plus admin (guru) pages under `app/admin`.
- UI text is in Bahasa Indonesia. Colours are `warna1`–`warna7` in `app/globals.css`.

## "Latihan terkunci" = locked example program
In `app/siswa/latihan/page.tsx` the example code shows faded behind a textarea. The student must retype it: only the correct next character is accepted, copy/paste/cut/right-click are blocked, and a timer runs.
It does **not** lock the order of exercises — any exercise can be opened from the sidebar. Don't describe it as level unlocking.

## Stack and setup
- Next.js 15.5 (App Router) + TypeScript + Tailwind v4, deployed on **Vercel** from GitHub `asvarasaga/PlatformPembelajaran` (branch `main`).
- **Firebase Firestore**, read directly from the browser (`lib/firebase.ts`). No Firebase Auth: login checks the `guru` / `murid` collections and stores flags (`isGuru`, `isSiswa`, `namaSiswa`, `nomorSiswa`…) in localStorage.
- Firebase config comes from `NEXT_PUBLIC_FIREBASE_*` variables in `.env.local` (git-ignored). The same six variables must be set in Vercel → Settings → Environment Variables, then redeploy.
- Firestore rules allow read/write only on the collections the app uses: `guru, jawaban, latihan, latihan_murid, murid, topics, tugas`. The old test-mode rule expired on 28 Oct 2025 and caused `permission-denied` (empty pages).
- Don't run `npm run build` while `npm run dev` is running — both write to `.next` and corrupt it. Fix: stop dev, delete `.next`, restart.

## Open items
- The API key was committed in old git history. Restrict or rotate it in Google Cloud Console.
- Thesis text that doesn't match the website:
  - Wokwi simulation links were removed from the website on 3 Nov 2026 (student dashboard button, "Jalankan Simulasi" button, admin "Link Wokwi" field). BAB I–III, the modul and jobsheet still mention simulation and need rewording.
  - The jobsheet/modul describe "Latihan Terkunci Tahap 1–6" (each stage opens after the previous one). The website does not lock order yet.
  - BAB IV is almost entirely another thesis (Radio Kontrol 6 Channel, SMK N 2, XI TAV). Full list: `D:\skripsi\CATATAN_REVISI_SKRIPSI.md`.
  - BAB III says backend uses **REST API + Prisma** — it actually uses Firebase Firestore.
  - BAB III instrument section mentions **"elevator trainer"** (copied from another thesis).
  - BAB II mentions **kuis** — the website has none.
- Tugas question types (added 25 Nov 2026, matching the jobsheet): petunjuk, isian, pilihan (incl. Benar/Salah), tabel, centang. Types/helpers in `lib/tugas.ts`, rendering in `components/tugas/`. Old questions without `type` count as `isian`. Table and checklist answers are stored as JSON strings (Firestore forbids nested arrays).
- Content entered 25 Nov 2026 from the **revised** docs in `D:\skripsi\revisi` (the 15 Nov copies in `D:\skripsi` are unrevised and still mention Wokwi): Tugas "Jobsheet 1–6" and Teori "Modul I–VI" (Soal Evaluasi left out). Module pictures live in `public/teori/`. Teori text supports a small markup (`##`, `###`, code fences, `|` tables, `>` callouts, `![](url)`) rendered by `components/teori-isi.tsx`.
- User guide: `/panduan` page (`app/panduan/page.tsx`) reads its text from `lib/panduan.json`. The Word book `D:\skripsi\BUKU_PANDUAN_PENGGUNAAN_WEBSITE.docx` was generated from the same JSON, so update the JSON first when the guide changes.
- Official thesis title: "Pengembangan Media Pembelajaran Berbasis Website dengan Sistem Latihan Terkunci untuk Praktik Pemrograman Sistem Embedded di SMK Negeri 3 Yogyakarta". Author Maulana Rizal Ramadhan, NIM 21518241051.
- Professor's feedback done: Home button moved away from Logout, Back button ("← Kembali") added in `components/ui/header.tsx`; Home goes to `/`.
- Media expert 2 (Ariadie) revisions done 9 Dec 2026 (`Catatan_Perbaikan_Program_Maulana.docx`, not in git):
  - **Tugas:** an empty sheet can't be sent (`soalKosong` in `lib/tugas.ts`). Guru sees "Lembar kosong" and has a "Kembalikan ke Siswa" button.
  - **Latihan:** typing accepts the longest matching prefix, so phone keyboards work.
  - **Phones:** dashboard menu is an icon rail (`components/menu-samping.tsx`). The Teori/Latihan/Tugas lists fold (`components/daftar-lipat.tsx`).
  - **Other:** Reset Password in Kelola Siswa, `app/not-found.tsx`, and "Mengatasi kendala" in `lib/panduan.json`.
  - **Data:** murid22's empty Jobsheet 1 submission was deleted; a backup is in `skripsijs/backup_jawaban_murid22.json`.
