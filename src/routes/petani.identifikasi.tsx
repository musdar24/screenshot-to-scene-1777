import { useRef, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert, Send, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { Isian, JudulHalaman, Kartu, Kosong, Lencana, Tombol, kelasInput, nadaKategori } from "@/components/kit";
import { RiwayatIdentifikasi } from "@/components/riwayat";
import { PILIHAN_BATANG, PILIHAN_BUAH, PILIHAN_DAUN, PILIHAN_KEPARAHAN } from "@/data/seed";
import type { Keparahan, LaporanIdentifikasi } from "@/data/types";
import { cocokkanGejala, semuaGejala } from "@/lib/identifikasi";
import { idBaru, tambahLaporan, useData, useSesi } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/petani/identifikasi")({
  component: HalamanIdentifikasi,
  head: () => ({
    meta: [
      { title: "Identifikasi Hama dan Penyakit Cabai — SiCabai" },
      { name: "description", content: "Isi gejala pada tanaman cabai untuk melihat kemungkinan hama atau penyakit dan penanganan awalnya." },
      { property: "og:title", content: "Identifikasi Hama dan Penyakit Cabai — SiCabai" },
      { property: "og:description", content: "Isi gejala pada tanaman cabai untuk melihat kemungkinan hama atau penyakit dan penanganan awalnya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function HalamanIdentifikasi() {
  const sesi = useSesi();
  const { gangguan, laporan } = useData();
  const pilihanGejala = semuaGejala(gangguan);
  const hasilRef = useRef<HTMLDivElement>(null);

  const [nama, setNama] = useState(sesi?.nama ?? "");
  const [lokasi, setLokasi] = useState(sesi?.lokasi ?? "");
  const [usia, setUsia] = useState("");
  const [daun, setDaun] = useState(PILIHAN_DAUN[0] ?? "");
  const [batang, setBatang] = useState(PILIHAN_BATANG[0] ?? "");
  const [buah, setBuah] = useState(PILIHAN_BUAH[0] ?? "");
  const [gejala, setGejala] = useState<string[]>([]);
  const [keparahan, setKeparahan] = useState<Keparahan>("Ringan");
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState<LaporanIdentifikasi | null>(null);

  const riwayat = laporan
    .filter((l) => l.petaniId === sesi?.id)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  function ubahGejala(g: string) {
    setGejala((lama) => (lama.includes(g) ? lama.filter((x) => x !== g) : [...lama, g]));
  }

  function kirim(e: FormEvent) {
    e.preventDefault();
    if (!sesi) return;
    if (gejala.length === 0) {
      setGalat("Pilih minimal satu gejala yang Anda temukan.");
      return;
    }
    setGalat("");
    const baru: LaporanIdentifikasi = {
      id: idBaru("l"),
      tanggal: new Date().toISOString(),
      petaniId: sesi.id,
      namaPetani: nama.trim(),
      lokasi: lokasi.trim(),
      usiaTanaman: Math.max(0, Math.round(Number(usia)) || 0),
      kondisiDaun: daun,
      kondisiBatang: batang,
      kondisiBuah: buah,
      gejala,
      keparahan,
      catatan: catatan.trim(),
      hasil: cocokkanGejala(gejala, gangguan),
      status: "Baru",
      tindakLanjut: "",
    };
    tambahLaporan(baru);
    setHasil(baru);
    setGejala([]);
    setCatatan("");
    setUsia("");
    toast.success("Laporan terkirim ke admin");
    requestAnimationFrame(() => hasilRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <>
      <JudulHalaman
        judul="Identifikasi Hama dan Penyakit"
        keterangan="Isi kondisi tanaman dan pilih gejala yang terlihat. Laporan Anda juga dikirim ke penyuluh."
      />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <Kartu>
          <form onSubmit={kirim} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Isian label="Nama petani">
                <input required value={nama} onChange={(e) => setNama(e.target.value)} className={kelasInput} />
              </Isian>
              <Isian label="Lokasi lahan">
                <input required value={lokasi} onChange={(e) => setLokasi(e.target.value)} placeholder="Desa / blok lahan" className={kelasInput} />
              </Isian>
              <Isian label="Usia tanaman (hari setelah tanam)">
                <input type="number" min={0} max={400} required value={usia} onChange={(e) => setUsia(e.target.value)} placeholder="Contoh: 45" className={kelasInput} />
              </Isian>
              <Isian label="Tingkat keparahan">
                <select
                  value={keparahan}
                  onChange={(e) => setKeparahan(PILIHAN_KEPARAHAN.find((k) => k === e.target.value) ?? "Ringan")}
                  className={kelasInput}
                >
                  {PILIHAN_KEPARAHAN.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </Isian>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Isian label="Kondisi daun">
                <select value={daun} onChange={(e) => setDaun(e.target.value)} className={kelasInput}>
                  {PILIHAN_DAUN.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Isian>
              <Isian label="Kondisi batang">
                <select value={batang} onChange={(e) => setBatang(e.target.value)} className={kelasInput}>
                  {PILIHAN_BATANG.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Isian>
              <Isian label="Kondisi buah">
                <select value={buah} onChange={(e) => setBuah(e.target.value)} className={kelasInput}>
                  {PILIHAN_BUAH.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Isian>
            </div>

            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-foreground">
                Gejala yang ditemukan <span className="font-normal text-muted-foreground">({gejala.length} dipilih)</span>
              </legend>
              {pilihanGejala.length === 0 ? (
                <Kosong teks="Belum ada data gejala. Hubungi admin." />
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {pilihanGejala.map((g) => {
                    const dipilih = gejala.includes(g);
                    return (
                      <label
                        key={g}
                        className={cn(
                          "flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm transition-colors",
                          dipilih ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:bg-accent",
                        )}
                      >
                        <input type="checkbox" checked={dipilih} onChange={() => ubahGejala(g)} className="mt-0.5 size-4 shrink-0 accent-primary" />
                        <span>{g}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>

            <Isian label="Catatan tambahan">
              <textarea rows={3} value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: muncul setelah hujan beberapa hari." className={kelasInput} />
            </Isian>

            {galat ? (
              <p role="alert" className="rounded-lg bg-chili/10 px-3 py-2 text-sm text-chili">
                {galat}
              </p>
            ) : null}

            <Tombol type="submit" className="w-full sm:w-auto">
              <Send className="size-4" aria-hidden="true" />
              Kirim dan lihat hasil
            </Tombol>
          </form>
        </Kartu>

        <div className="space-y-6">
          <div ref={hasilRef} className="scroll-mt-24">
            <Kartu>
              <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
                <Stethoscope className="size-5 text-primary" aria-hidden="true" />
                Hasil Identifikasi Awal
              </h2>
              {!hasil ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Hasil akan tampil di sini setelah formulir dikirim.
                </p>
              ) : (
                <div className="mt-3 space-y-4">
                  <p className="flex gap-2 rounded-lg bg-warning/15 px-3 py-2.5 text-sm text-foreground">
                    <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                    <span>
                      Hasil ini merupakan <strong>identifikasi awal</strong> berdasarkan pencocokan
                      gejala, <strong>bukan diagnosis pasti</strong>. Hubungi penyuluh pertanian
                      untuk memastikannya.
                    </span>
                  </p>
                  {hasil.hasil.length === 0 ? (
                    <Kosong teks="Gejala yang dipilih tidak cocok dengan data yang tersedia. Laporan tetap dikirim ke penyuluh." />
                  ) : (
                    hasil.hasil.map((h, i) => {
                      const info = gangguan.find((g) => g.id === h.gangguanId);
                      return (
                        <article key={h.gangguanId} className="rounded-xl border border-border p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-foreground">{h.nama}</h3>
                            <Lencana nada={nadaKategori(h.kategori)}>{h.kategori}</Lencana>
                            {i === 0 ? <Lencana nada="hijau">Paling mungkin</Lencana> : null}
                          </div>
                          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                            <div className="h-2 flex-1 rounded-full bg-muted">
                              <div className="h-2 rounded-full bg-primary" style={{ width: `${h.persen}%` }} />
                            </div>
                            <span className="font-semibold text-foreground">{h.persen}% gejala cocok</span>
                          </div>
                          <p className="mt-2 text-sm text-muted-foreground">
                            Gejala cocok: {h.gejalaCocok.join("; ")}
                          </p>
                          {info ? (
                            <div className="mt-3 space-y-2 text-sm">
                              <p className="text-muted-foreground">
                                <strong className="text-foreground">Penyebab: </strong>
                                {info.penyebab}
                              </p>
                              <div>
                                <p className="font-semibold text-foreground">Penanganan awal</p>
                                <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-muted-foreground">
                                  {info.penanganan.map((x) => (
                                    <li key={x}>{x}</li>
                                  ))}
                                </ol>
                              </div>
                            </div>
                          ) : null}
                        </article>
                      );
                    })
                  )}
                </div>
              )}
            </Kartu>
          </div>

          <Kartu>
            <h2 className="text-lg font-bold text-foreground">Riwayat Identifikasi</h2>
            <div className="mt-4">
              <RiwayatIdentifikasi daftar={riwayat} />
            </div>
          </Kartu>
        </div>
      </div>
    </>
  );
}
