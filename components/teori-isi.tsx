// Menampilkan isi teori dengan format sederhana (teks biasa tetap tampil seperti semula):
//   ## Judul bagian        ### Subjudul
//   ```  (awal/akhir contoh program)
//   | sel | sel |           (tabel, baris pertama = judul kolom)
//   > teks                  (kotak perhatian, baris pertama ditebalkan)
//   ![keterangan](url)      (gambar)
//   baris lain              (paragraf)

type Blok =
  | { jenis: "h2" | "h3" | "p"; teks: string }
  | { jenis: "kode"; teks: string }
  | { jenis: "tabel"; baris: string[][] }
  | { jenis: "catatan"; baris: string[] }
  | { jenis: "gambar"; teks: string; url: string };

function urai(isi: string): Blok[] {
  const lines = isi.replace(/\r/g, "").split("\n");
  const out: Blok[] = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.trim().startsWith("```")) {
      const kode: string[] = [];
      while (++i < lines.length && !lines[i].trim().startsWith("```")) kode.push(lines[i]);
      out.push({ jenis: "kode", teks: kode.join("\n") });
    } else if (l.startsWith("|")) {
      const baris: string[][] = [];
      for (; i < lines.length && lines[i].startsWith("|"); i++)
        baris.push(lines[i].replace(/^\||\|\s*$/g, "").split("|").map((c) => c.trim()));
      i--;
      out.push({ jenis: "tabel", baris });
    } else if (l.startsWith(">")) {
      const baris: string[] = [];
      for (; i < lines.length && lines[i].startsWith(">"); i++) baris.push(lines[i].replace(/^>\s?/, ""));
      i--;
      out.push({ jenis: "catatan", baris });
    } else if (l.startsWith("### ")) out.push({ jenis: "h3", teks: l.slice(4) });
    else if (l.startsWith("## ")) out.push({ jenis: "h2", teks: l.slice(3) });
    else {
      const g = l.match(/^!\[(.*)\]\((.+)\)\s*$/);
      if (g) out.push({ jenis: "gambar", teks: g[1], url: g[2] });
      else if (l.trim()) out.push({ jenis: "p", teks: l });
    }
  }
  return out;
}

export default function TeoriIsi({ isi }: { isi: string }) {
  return (
    <div className="space-y-3 text-lg leading-relaxed text-muted-foreground">
      {urai(isi).map((b, i) => {
        switch (b.jenis) {
          case "h2":
            return <h2 key={i} className="pt-4 text-xl font-bold text-warna4">{b.teks}</h2>;
          case "h3":
            return <h3 key={i} className="pt-2 font-semibold text-warna2">{b.teks}</h3>;
          case "kode":
            return (
              <pre key={i} className="overflow-x-auto rounded-lg bg-warna4 p-4 text-sm text-background">
                <code>{b.teks}</code>
              </pre>
            );
          case "tabel":
            return (
              <div key={i} className="overflow-x-auto">
                <table className="w-full border-collapse bg-background text-base">
                  <thead>
                    <tr className="bg-warna2 text-background">
                      {b.baris[0].map((c, j) => (
                        <th key={j} className="border border-warna4/40 px-2 py-1 text-left">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.baris.slice(1).map((r, k) => (
                      <tr key={k}>
                        {r.map((c, j) => (
                          <td key={j} className="border border-warna4/40 px-2 py-1 align-top">{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "catatan":
            return (
              <div key={i} className="rounded-lg border-l-4 border-warna1 bg-warna1/10 p-3">
                <p className="font-bold text-warna1">{b.baris[0]}</p>
                {b.baris.slice(1).map((t, k) => <p key={k}>{t}</p>)}
              </div>
            );
          case "gambar":
            return (
              <figure key={i} className="text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.url} alt={b.teks} className="mx-auto max-h-96 rounded-lg shadow-md" />
                <figcaption className="mt-1 text-sm">{b.teks}</figcaption>
              </figure>
            );
          default:
            return <p key={i} className="whitespace-pre-line">{b.teks}</p>;
        }
      })}
    </div>
  );
}
