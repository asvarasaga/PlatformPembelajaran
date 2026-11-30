import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Akun superadmin disimpan di koleksi "guru" (role: "superadmin").
// Password default ini hanya dipakai saat dokumen superadmin belum ada,
// yaitu pada instalasi baru atau jika dokumennya dihapus dari Firestore.
// Untuk mengganti nama/password default, ubah dua nilai di bawah ini
// sebelum login pertama kali.
export const SUPERADMIN_NAMA = "superadmin";
export const SUPERADMIN_DEFAULT_PASSWORD = "123456";

// Buat dokumen superadmin bila belum ada dan password default yang dipakai.
// Mengembalikan true jika dokumen baru saja dibuat.
export async function bootstrapSuperadmin(password: string): Promise<boolean> {
  const snap = await getDocs(
    query(collection(db, "guru"), where("nama", "==", SUPERADMIN_NAMA))
  );
  if (!snap.empty || password !== SUPERADMIN_DEFAULT_PASSWORD) return false;

  await addDoc(collection(db, "guru"), {
    nama: SUPERADMIN_NAMA,
    password: SUPERADMIN_DEFAULT_PASSWORD,
    role: "superadmin",
    createdAt: new Date(),
  });
  return true;
}
