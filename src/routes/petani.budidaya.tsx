import { useState, type FormEvent } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Activity, BookOpen, ChevronDown, Save } from "lucide-react";
import { toast } from "sonner";
import { Isian, JudulHalaman, Kartu, Kosong, Tombol, kelasInput, kelasTab } from "@/components/kit";
import { RiwayatMonitoring } from "@/components/riwayat";
import { PILIHAN_AKTIVITAS, PILIHAN_BATANG, PILIHAN_BUAH, PILIHAN_DAUN, PILIHAN_KONDISI } from "@/data/seed";
import type { KondisiTanaman, Sesi } from "@/data/types";
import { idBaru, tambahMonitoring, useData, useSesi } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/petani/budidaya")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } =>
    typeof search["tab"] === "string" ? { tab: search["tab"] } : {},
  component: HalamanBudidaya,
  head: () => ({
    meta: [
      { title: "Panduan Budidaya & Monitoring Cabai — SiCabai" },
      { name: "description", content: "Panduan pengembangan tanaman cabai dari persiapan lahan hingga panen, serta pencatatan perkembangan tanaman." },
      { property: "og:title", content: "Panduan Budidaya & Monitoring Cabai — SiCabai" },
      { property: "og:description", content: "Panduan pengembangan tanaman cabai dari persiapan lahan hingga panen, serta pencatatan perkembangan tanaman." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function HalamanBudidaya() {
  const { tab: tabUrl } = Route.useSearch();
  const tab = tabUrl === "monitoring" ? "monitoring" : "panduan";
  const sesi = useSesi();

  return (
    <>
      <JudulHalaman
        judul="Pengembangan dan Monitoring Tanaman"
        keterangan="Ikuti panduan budidaya cabai dan catat perkembangan tanaman Anda."
      />
      <div className="mb-5 inline-flex max-w-full gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1">
        <Link to="/petani/budidaya" search={{ tab: "panduan" }} className={kelasTab(tab === "panduan")}>
          <BookOpen className="size-4" aria-hidden="true" />
          Panduan Pengembangan
        </Link>
        <Link to="/petani/budidaya" search={{ tab: "monitoring" }} className={kelasTab(tab === "monitoring")}>
          <Activity className="size-4" aria-hidden="true" />
          Monitoring Perkembangan
        </Link>
      </div>
      {tab === "panduan" ? <BagianPanduan /> : sesi ? <BagianMonitoring sesi={sesi} /> : null}
    </>
  );
}

function BagianPanduan() {
  const { panduan } = useData();
  const daftar = [...panduan].sort((a, b) => a.urutan - b.urutan);
  const [terbuka, setTerbuka] = useState<string | null>(daftar[0]?.id ?? null);

  if (daftar.length === 0) return <Kosong teks="Belum ada panduan budidaya." />;
  return (
    <ol className="space-y-3">
      {daftar.map((p, i) => {
        const buka = terbuka === p.id;
        return (
          <li key={p.id} className="rounded-2xl border border-border bg-card shadow-soft">
            <button
              type="button"
              aria-expanded={buka}
              onClick={() => setTerbuka(buka ? null : p.id)}
              className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 text-left sm:px-5"
            >
              <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block font-bold text-foreground">{p.judul}</span>
                <span className="block text-sm text-muted-foreground">{p.ringkasan}</span>
              </span>
              <ChevronDown className={cn("size-5 text-muted-foreground transition-transform", buka && "rotate-180")} aria-hidden="true" />
            </button>
            {buka ? (
              <ul className="list-disc space-y-1.5 border-t border-border px-5 py-4 pl-10 text-sm text-foreground sm:pl-20">
                {p.langkah.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

function BagianMonitoring({ sesi }: { sesi: Sesi }) {
  const { monitoring } = useData();
  const riwayat = monitoring
    .filter((m) => m.petaniId === sesi.id)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const [lokasi, setLokasi] = useState(sesi.lokasi);
  const [usia, setUsia] = useState("");
  const [tinggi, setTinggi] = useState("");
  const [kondisi, setKondisi] = useState<KondisiTanaman>("Sehat");
  const [aktivitas, setAktivitas] = useState<string[]>([]);
  const [daun, setDaun] = useState(PILIHAN_DAUN[0] ?? "");
  const [batang, setBatang] = useState(PILIHAN_BATANG[0] ?? "");
  const [buah, setBuah] = useState(PILIHAN_BUAH[0] ?? "");
  const [catatan, setCatatan] = useState("");

  function ubahAktivitas(a: string) {
    setAktivitas((lama) => (lama.includes(a) ? lama.filter((x) => x !== a) : [...lama, a]));
  }

  function kirim(e: FormEvent) {
    e.preventDefault();
    tambahMonitoring({
      id: idBaru("m"),
      tanggal: new Date().toISOString(),
      petaniId: sesi.id,
      namaPetani: sesi.nama,
      lokasi: lokasi.trim(),
      usiaTanaman: Math.max(0, Math.round(Number(usia)) || 0),
      tinggiCm: Math.max(0, Math.round(Number(tinggi)) || 0),
      kondisiTanaman: kondisi,
      aktivitas,
      kondisiDaun: daun,
      kondisiBatang: batang,
      kondisiBuah: buah,
      catatan: catatan.trim(),
      status: "Baru",
      tindakLanjut: "",
    });
    setUsia("");
    setTinggi("");
    setAktivitas([]);
    setCatatan("");
    toast.success("Catatan perkembangan disimpan");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <Kartu>
        <h2 className="text-lg font-bold text-foreground">Catat Perkembangan Tanaman</h2>
        <form onSubmit={kirim} className="mt-4 space-y-4">
          <Isian label="Lokasi lahan">
            <input required value={lokasi} onChange={(e) => setLokasi(e.target.value)} className={kelasInput} />
          </Isian>
          <div className="grid gap-4 sm:grid-cols-3">
            <Isian label="Usia tanaman (hari)">
              <input type="number" min={0} max={400} required value={usia} onChange={(e) => setUsia(e.target.value)} placeholder="Contoh: 45" className={kelasInput} />
            </Isian>
            <Isian label="Tinggi tanaman (cm)">
              <input type="number" min={0} max={300} required value={tinggi} onChange={(e) => setTinggi(e.target.value)} placeholder="Contoh: 50" className={kelasInput} />
            </Isian>
            <Isian label="Kondisi tanaman">
              <select
                value={kondisi}
                onChange={(e) => setKondisi(PILIHAN_KONDISI.find((k) => k === e.target.value) ?? "Sehat")}
                className={kelasInput}
              >
                {PILIHAN_KONDISI.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Isian>
          </div>

          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-foreground">Aktivitas perawatan</legend>
            <div className="flex flex-wrap gap-2">
              {PILIHAN_AKTIVITAS.map((a) => {
                const dipilih = aktivitas.includes(a);
                return (
                  <label
                    key={a}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors",
                      dipilih ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:bg-accent",
                    )}
                  >
                    <input type="checkbox" checked={dipilih} onChange={() => ubahAktivitas(a)} className="size-4 accent-primary" />
                    {a}
                  </label>
                );
              })}
            </div>
          </fieldset>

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

          <Isian label="Catatan perkembangan">
            <textarea rows={3} value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: bunga mulai muncul, daun hijau segar." className={kelasInput} />
          </Isian>

          <Tombol type="submit" className="w-full sm:w-auto">
            <Save className="size-4" aria-hidden="true" />
            Simpan catatan
          </Tombol>
        </form>
      </Kartu>

      <Kartu>
        <h2 className="text-lg font-bold text-foreground">Riwayat Monitoring</h2>
        <div className="mt-4">
          <RiwayatMonitoring daftar={riwayat} />
        </div>
      </Kartu>
    </div>
  );
}
