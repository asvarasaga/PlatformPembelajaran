import Link from "next/link";

// Halaman untuk alamat yang tidak ada (galat 404)
export default function TidakDitemukan() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-warna3 p-6">
      <div className="max-w-md rounded-2xl bg-warna5 p-8 text-center shadow-lg">
        <p className="text-5xl font-extrabold text-warna1">404</p>
        <h1 className="mt-2 text-2xl font-bold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-warna4/80">
          Alamat yang dibuka tidak tersedia. Periksa kembali alamatnya atau kembali ke halaman utama.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded bg-warna1 px-4 py-2 font-semibold text-background hover:bg-warna4">
            Halaman Utama
          </Link>
          <Link href="/panduan" className="rounded bg-foreground px-4 py-2 font-semibold text-background hover:bg-warna2">
            Panduan
          </Link>
        </div>
      </div>
    </div>
  );
}
