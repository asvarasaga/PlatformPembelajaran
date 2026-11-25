"use client";

import {
  Question,
  jenisOf,
  bacaTabel,
  bacaCentang,
  koreksi,
} from "@/lib/tugas";

interface Props {
  q: Question;
  nomor: number | null;
  value?: string;
  // tanpa onChange = mode lihat saja (jawaban sudah dikirim / halaman guru)
  onChange?: (value: string) => void;
  // tampilkan kunci jawaban dan warna benar/salah (halaman guru)
  tampilKunci?: boolean;
}

const sel = "border border-warna4/40 px-2 py-1 align-top";

export default function SoalView({ q, nomor, value, onChange, tampilKunci }: Props) {
  const jenis = jenisOf(q);
  const bisaIsi = !!onChange;
  const hasil = tampilKunci ? koreksi(q, value) : null;
  const warnaHasil =
    hasil === null ? "border-warna4/40" : hasil ? "border-mudah border-2" : "border-sulit border-2";

  if (jenis === "petunjuk") {
    return (
      <div className="rounded-lg bg-warna3/60 p-3">
        <p className="whitespace-pre-line font-semibold">{q.question}</p>
        {q.code && (
          <pre className="mt-2 overflow-x-auto rounded bg-warna4 p-3 text-sm text-background">
            <code>{q.code}</code>
          </pre>
        )}
        {q.img && <img src={q.img} alt={q.question} className="mt-2 max-h-80 rounded shadow" />}
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <span className="font-bold">{nomor}.</span>
      <div className="flex-1 min-w-0">
        <p className="mb-2 whitespace-pre-line">{q.question}</p>

        {jenis === "isian" &&
          (bisaIsi ? (
            <textarea
              className="w-full border rounded p-2 bg-background"
              value={value || ""}
              onChange={(e) => onChange(e.target.value)}
            />
          ) : (
            <p className={`p-2 border rounded bg-background whitespace-pre-line ${warnaHasil}`}>
              {value || "-"}
            </p>
          ))}

        {jenis === "pilihan" && (
          <div className="space-y-1">
            {(q.options || []).map((opsi, i) => {
              const dipilih = value === opsi;
              const kunci = tampilKunci && q.answer === opsi;
              return (
                <label
                  key={i}
                  className={`flex items-center gap-2 rounded px-2 py-1 ${
                    dipilih ? `bg-background ${warnaHasil}` : ""
                  } ${kunci ? "font-semibold" : ""} ${bisaIsi ? "cursor-pointer" : ""}`}
                >
                  <input
                    type="radio"
                    checked={dipilih}
                    disabled={!bisaIsi}
                    onChange={() => onChange?.(opsi)}
                  />
                  <span>
                    {String.fromCharCode(97 + i)}. {opsi}
                    {kunci && " ✔ (kunci)"}
                  </span>
                </label>
              );
            })}
          </div>
        )}

        {jenis === "tabel" && <TabelIsian q={q} value={value} onChange={onChange} />}

        {jenis === "centang" && <DaftarPeriksa q={q} value={value} onChange={onChange} />}

        {tampilKunci && (jenis === "isian" || jenis === "pilihan") && q.answer && (
          <p className="mt-1 text-sm text-muted-foreground">Kunci: {q.answer}</p>
        )}
      </div>
    </div>
  );
}

function TabelIsian({ q, value, onChange }: Pick<Props, "q" | "value" | "onChange">) {
  const grid = bacaTabel(q, value);
  const ubah = (i: number, j: number, v: string) => {
    const baru = grid.map((r) => [...r]);
    baru[i][j] = v;
    onChange?.(JSON.stringify(baru));
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse bg-background text-sm">
        <thead>
          <tr className="bg-warna2 text-background">
            {(q.columns || []).map((c, j) => (
              <th key={j} className={sel}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(q.rows || []).map((r, i) => (
            <tr key={i}>
              {r.cells.map((isi, j) => (
                <td key={j} className={sel}>
                  {/* sel yang sudah diisi guru tampil sebagai teks, sel kosong diisi siswa */}
                  {isi ? (
                    isi
                  ) : onChange ? (
                    <textarea
                      rows={1}
                      className="w-full min-w-24 resize-y rounded border border-warna2/40 bg-warna5/40 p-1"
                      value={grid[i][j]}
                      onChange={(e) => ubah(i, j, e.target.value)}
                    />
                  ) : (
                    <span className="whitespace-pre-line text-warna2">{grid[i][j] || "-"}</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DaftarPeriksa({ q, value, onChange }: Pick<Props, "q" | "value" | "onChange">) {
  const v = bacaCentang(q, value);
  const ubah = (i: number, field: "c" | "n", isi: boolean | string) => {
    const baru = { c: [...v.c], n: [...v.n] };
    if (field === "c") baru.c[i] = isi as boolean;
    else baru.n[i] = isi as string;
    onChange?.(JSON.stringify(baru));
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse bg-background text-sm">
        <thead>
          <tr className="bg-warna2 text-background">
            <th className={`${sel} w-10`}>No</th>
            <th className={sel}>Langkah / Pemeriksaan</th>
            <th className={`${sel} w-20`}>Selesai (✓)</th>
            <th className={sel}>Catatan</th>
          </tr>
        </thead>
        <tbody>
          {(q.items || []).map((item, i) => (
            <tr key={i}>
              <td className={`${sel} text-center`}>{i + 1}</td>
              <td className={sel}>{item}</td>
              <td className={`${sel} text-center`}>
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={v.c[i]}
                  disabled={!onChange}
                  onChange={(e) => ubah(i, "c", e.target.checked)}
                />
              </td>
              <td className={sel}>
                {onChange ? (
                  <input
                    className="w-full rounded border border-warna2/40 bg-warna5/40 p-1"
                    value={v.n[i]}
                    onChange={(e) => ubah(i, "n", e.target.value)}
                  />
                ) : (
                  v.n[i] || "-"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
