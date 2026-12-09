"use client"
import DaftarLipat from "@/components/daftar-lipat";
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { db } from "@/lib/firebase"
import { collection, 
  getDocs, 
  addDoc,
  orderBy,
  doc,
  setDoc,
  query,

} from "firebase/firestore"

export default function LatihanPage() {
  const [latihanList, setLatihanList] = useState<any[]>([])
  const [currentLatihan, setCurrentLatihan] = useState<any | null>(null)
  const [userCode, setUserCode] = useState("")
  const [nama, setNama] = useState("")
  const [noAbsen, setNoAbsen] = useState("")
  const [selesaiList, setSelesaiList] = useState<string[]>([]) // 🔹 list latihan yang sudah submit
  const [isSiswa, setIsSiswa] = useState<Boolean>(false) // 🔹 apakah ini siswa (bukan guru)
  const [isGuru, setIsGuru] = useState<Boolean>(false) // 🔹 apakah ini guru (bukan siswa)
  const [timer, setTimer] = useState(0) // detik
  const [isRunning, setIsRunning] = useState(false)
  const timerRef = useRef <NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  // kode contoh (samar) ikut digulir bersama kotak ketik agar barisnya tetap sejajar
  const contohRef = useRef<HTMLPreElement | null>(null)
  // tanda merah sesaat ketika karakter yang diketik ditolak
  const [salahKetik, setSalahKetik] = useState(false)
  const salahRef = useRef<NodeJS.Timeout | null>(null)
  const tandaiSalahKetik = () => {
    setSalahKetik(true)
    if (salahRef.current) clearTimeout(salahRef.current)
    salahRef.current = setTimeout(() => setSalahKetik(false), 800)
  }
  // 🔹 Reset kode
  const resetUserCode = () => {
    setUserCode("")
    setTimer(0)
    setIsRunning(false)
    if (timerRef.current) clearInterval(timerRef.current)
    localStorage.removeItem("userCode")
  }
  // Format waktu jadi mm:ss
    const formatTime = (ms: number) => {
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  const millis = Math.floor(ms % 1000)

  if (minutes > 0) {
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}.${millis.toString().padStart(3, "0")}`
  }

  return `${seconds.toString().padStart(2, "0")}.${millis
    .toString()
    .padStart(3, "0")}`
}
  // 🔹 Selesaikan kode (langsung isi semua)
  const completeUserCode = () => {
    if (currentLatihan) {
      setUserCode(currentLatihan.code)
      localStorage.setItem("userCode", currentLatihan.code)
      stopTimer()
    }
  }
  const startTimer = () => {
  if (!isRunning) {
    setIsRunning(true)
    startTimeRef.current = Date.now() - timer // resume dari posisi terakhir
    intervalRef.current = setInterval(() => {
      setTimer(Date.now() - (startTimeRef.current || 0))
    }, 10) // update setiap 10ms
  }
}
  const stopTimer = () => {
  setIsRunning(false)
  if (intervalRef.current) clearInterval(intervalRef.current)
}

const resetTimer = () => {
  setIsRunning(false)
  if (intervalRef.current) clearInterval(intervalRef.current)
  setTimer(0)
  startTimeRef.current = null // ✅ reset base time juga
}
  // 🔹 Ambil data latihan & identitas siswa
  useEffect(() => {
  const fetchLatihan = async () => {
    try {
      // urutkan latihan berdasarkan createdAt (paling lama dulu)
      const q = query(collection(db, "latihan"), orderBy("createdAt", "asc"));
      const snap = await getDocs(q);
      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      
      setLatihanList(data);
      if (data.length > 0) {
        setCurrentLatihan(data[0]);
        resetUserCode();
      }
    } catch (err) {
      console.error("Gagal ambil latihan:", err);
    }
  };

  fetchLatihan();

  // Ambil data dari localStorage
  const savedUserCode = localStorage.getItem("userCode");
  if (savedUserCode) setUserCode(savedUserCode);
  setNama(localStorage.getItem("namaSiswa") || "");
  setNoAbsen(localStorage.getItem("nomorSiswa") || "");
}, []);


  useEffect(() => {
  const checkSiswa = async () => {
    const savedNama = localStorage.getItem("namaSiswa") || ""
    const savedAbsen = localStorage.getItem("nomorSiswa") || ""
    const Savedstate = localStorage.getItem("isGuru") === "true"
    setIsGuru(Savedstate)
    setNama(savedNama)
    setNoAbsen(savedAbsen)

    if (!savedNama) {
      setIsSiswa(false)
      return
    }

    try {
      const snap = await getDocs(collection(db, "latihan_murid"))
      const data = snap.docs.map((doc) => doc.data())

      // 🔹 Cari apakah nama ada di database
      const muridData = data.filter(
        (item: any) => item.nama === savedNama && item.noAbsen === savedAbsen
      )

      if (muridData.length > 0) {
        setIsSiswa(true)
        // 🔹 tandai latihan yang sudah selesai
        setSelesaiList(muridData.map((item: any) => item.latihanId))
      } else {
        setIsSiswa(false)
      }
    } catch (err) {
      console.error("Gagal cek siswa:", err)
      setIsSiswa(false)
    }
  }

  checkSiswa()
}, [])

  // 🔹 Simpan kode tiap kali berubah
  useEffect(() => {
    localStorage.setItem("userCode", userCode)
  }, [userCode])

  const isComplete = currentLatihan && userCode === currentLatihan.code
  const sudahSubmit = currentLatihan && selesaiList.includes(currentLatihan.id)
  const siswasubmit = isSiswa === true

  useEffect(() => {
    if (isComplete) {
      stopTimer()
    }
  }, [isComplete])

  // 🔹 Submit jawaban ke Firestore
  const submitLatihan = async () => {
    if (!nama || !noAbsen) {
      alert("Identitas siswa tidak ditemukan. Silakan login ulang.")
      return
    }
    if (!currentLatihan) return

    try {
      const docId = `${currentLatihan.id}_${noAbsen}`

      await setDoc(doc(db, "latihan_murid", docId), {
         nama,
        noAbsen,
        latihanId: currentLatihan.id,
        status: "selesai",
        waktu: timer, // simpan timer ke firestore
        timestamp: new Date(),
      })

      setSelesaiList((prev) => [...prev, currentLatihan.id]) // ✅ tandai latihan selesai
      alert("Latihan berhasil dikirim!")
    } catch (err) {
      console.error("Gagal submit jawaban:", err)
      alert("Latihan gagal dikirim. Periksa koneksi internet lalu coba lagi.")
    }
  }
  return (
    <div className="flex flex-col md:flex-row min-h-screen md:h-screen bg-warna3">
      {/* Sidebar */}
      <aside className="w-auto md:w-72 shrink-0 max-h-[75vh] md:max-h-none bg-warna5 p-4 m-4 rounded-xl shadow overflow-y-auto">
        <DaftarLipat judul="Daftar Latihan" terpilih={String(currentLatihan?.title || "").split("|")[0]}>
        {latihanList.length === 0 ? (
          <p>Belum ada latihan. Silakan hubungi guru.</p>
        ) : (
          latihanList.map((latihan) => (
            <div
              key={latihan.id}
              onClick={() => {
                setCurrentLatihan(latihan)
                resetUserCode()
              }}
              className={`p-4 mb-2 rounded cursor-pointer group ${
                currentLatihan?.id === latihan.id
                  ? "bg-warna4 border-2 border-warna1"
                  : "hover:bg-warna2 bg-warna1"
              }`}
            >
              <h3 className=" rounded-md font-semibold">
                  {String(latihan.title || "").split("|").map((part: string, i: number) => {
                    // warna default per bagian (saat tidak aktif)
                    const colors = ["text-foreground text-lg group-hover:text-background"]

                    let base = "cursor-pointer transition-colors duration-300 "

                    if (currentLatihan.id === latihan.id) {
                      // kalau card ini aktif
                      if (i === 0) {
                        base += "text-background text-xl font-bold"
                      } else {
                        base += "text-warna2"
                      }
                    } else {
                      // kalau card ini tidak aktif → pakai warna sesuai index
                      base += colors[i] || "text-foreground group-hover:text-background"
                    }

                    return (
                      <span key={i} className={base}>
                        {part.trim()}{" "}
                      </span>
                    )
                  })}
                </h3>
              <p className="text-sm">
                  {String(latihan.desc || "").split("|").map((part: string, i: number) => {
                    // warna default per bagian (saat tidak aktif)
                    const colors = ["text-foreground group-hover:text-background"]

                    let base = "cursor-pointer transition-colors duration-300 "

                    if (currentLatihan.id === latihan.id) {
                      // kalau card ini aktif
                      if (i === 0) {
                        base += "text-background"
                      } else {
                        base += "text-warna2"
                      }
                    } else {
                      // kalau card ini tidak aktif → pakai warna sesuai index
                      base += colors[i] || "text-foreground group-hover:text-background"
                    }

                    return (
                      <span key={i} className={base}>
                        {part.trim()}{" "}
                      </span>
                    )
                  })}
                </p>
              {selesaiList.includes(latihan.id) && (
                <span className="text-green-600 text-xs">✅ Selesai</span>
              )}
            </div>
          ))
        )}
        </DaftarLipat>
      </aside>

      {/* Content */}
      <main className="flex-1 min-w-0 bg-warna5 m-4 p-4 md:p-6 rounded-xl shadow overflow-y-auto">
        {currentLatihan ? (
          <>
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-bold">{currentLatihan.title}</h1>
              {isGuru === true && (
                <Button className="p-2 rounded inline-block" onClick={() => completeUserCode()}>
                  Complete Code
                </Button>
              )}
            </div>
            {!isGuru && (
              <p className="mb-2 text-sm font-semibold" aria-live="polite">
                Status:{" "}
                {sudahSubmit ? (
                  <span className="rounded bg-green-100 px-2 py-0.5 text-green-800">Sudah dikirim</span>
                ) : isComplete ? (
                  <span className="rounded bg-yellow-100 px-2 py-0.5 text-yellow-800">
                    Kode lengkap, tekan Kirim Latihan
                  </span>
                ) : (
                  <span className="rounded bg-background px-2 py-0.5">
                    Belum selesai ({currentLatihan.code ? Math.floor((userCode.length / currentLatihan.code.length) * 100) : 0}%)
                  </span>
                )}
              </p>
            )}
            <div className="flex flex-wrap justify-between gap-2 text-muted-foreground mb-1">
              <p>{currentLatihan.desc}</p>
              <div className="text-lg font-mono p-2 rounded">
                ⏱ Timer: {formatTime(timer)}
              </div>
            </div>
            
            <div className="relative w-full h-[45dvh] min-h-56 md:h-64 mb-4">
              <pre ref={contohRef} className="absolute inset-0 bg-black text-muted-foreground p-4 rounded-lg overflow-hidden whitespace-pre opacity-40 pointer-events-none font-mono text-sm leading-6">
                {currentLatihan.code}
              </pre>

              <textarea
  value={userCode}
  onChange={(e) => {
    // Bagian awal yang sama dengan contoh program saja yang diterima.
    // Cara ini juga bekerja di keyboard HP, yang sering mengirim satu kata sekaligus
    // atau mengganti kata (bukan satu huruf di akhir seperti keyboard laptop).
    const input = e.target.value
    const targetCode: string = currentLatihan.code

    // 🔹 mulai timer kalau belum jalan
    if (!isRunning) startTimer()

    let n = 0
    while (n < input.length && n < targetCode.length && input[n] === targetCode[n]) n++
    // tambahan teks yang terlalu panjang sekaligus dianggap tempel, bukan mengetik
    const next = n - userCode.length > 20 ? userCode : targetCode.slice(0, n)

    if (next.length < input.length) tandaiSalahKetik()
    setUserCode(next)
  }}
  onBeforeInput={(e) => {
    const jenis = (e.nativeEvent as InputEvent).inputType
    if (jenis === "insertFromPaste" || jenis === "insertFromDrop") e.preventDefault()
  }}
  onDrop={(e) => e.preventDefault()}
  onFocus={(e) => {
    const el = e.currentTarget
    // di HP, geser kotak ketik agar tidak tertutup keyboard
    setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 300)
  }}
  autoComplete="off"
  autoCorrect="off"
  autoCapitalize="off"
  spellCheck={false}
  wrap="off"
  onScroll={(e) => {
    if (!contohRef.current) return
    contohRef.current.scrollTop = e.currentTarget.scrollTop
    contohRef.current.scrollLeft = e.currentTarget.scrollLeft
  }}
  className={`absolute inset-0 w-full h-full p-4 bg-transparent font-mono text-sm leading-6 whitespace-pre text-foreground overflow-auto rounded-lg resize-none transition-shadow ${
    salahKetik ? "ring-4 ring-warna6" : ""
  }`}
  onCopy={(e) => e.preventDefault()}
  onPaste={(e) => e.preventDefault()}
  onCut={(e) => e.preventDefault()}
  onContextMenu={(e) => e.preventDefault()}
  onKeyDown={(e) => {
    if ((e.ctrlKey || e.metaKey) && ["v", "c", "x"].includes(e.key.toLowerCase())) {
      e.preventDefault()
    } 
  }}
/>
            </div>
            {/* umpan balik salah ketik: tempat teks selalu disediakan agar tata letak tidak bergeser */}
            <p className={`-mt-3 mb-2 h-5 text-sm font-semibold text-warna6 ${salahKetik ? "visible" : "invisible"}`} aria-live="polite">
              Karakter belum sesuai, perhatikan contoh program.
            </p>

            <div className="flex mb-4 ">
              {/* Logika tombol */}
                <Button
                  onClick={() => {
                    resetUserCode()
                    resetTimer()
                  }}
                  className="bg-foreground text-background px-4 py-2 rounded hover:bg-warna6 hover:text-foreground"
                >
                  Ulangi Kode
                </Button>
                <div className="ml-4">
              { isComplete && (
                <div className="flex gap-4 "><Button
                    onClick={() => {
                      navigator.clipboard.writeText(userCode)
                      alert("Kode berhasil disalin ke clipboard!")
                    }}
                    className="bg-warna1 text-background px-4 py-2 rounded hover:bg-warna2"
                  >
                    Salin Kode
                  </Button></div>
              )}
              </div>
              
              <div className="ml-auto">
                {!isGuru && (
            <div className="ml-auto">
              {(isComplete && !sudahSubmit) || (!isComplete && sudahSubmit) ? (
                <Button
                  onClick={isComplete && !sudahSubmit ? submitLatihan : completeUserCode}
                  className="bg-warna2 text-background px-4 py-2 rounded hover:bg-warna4"
                >
                  {isComplete && !sudahSubmit ? "Kirim Latihan" : "Selesaikan Kode"}
                </Button>
              ) : null}
            </div>
          )}
              </div>
            </div>
          </>
        ) : (
          <p>Tidak ada latihan dipilih.</p>
        )}
      </main>
    </div>
  )
}
