import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Activity, ArrowRight, ChevronDown, ClipboardList, Ruler, ScanSearch, Sprout, Sun } from "lucide-react";
import { Kartu, KartuStatistik, Kosong, Lencana, nadaKategori, nadaKondisi, formatTanggal } from "@/components/kit";
import { RiwayatIdentifikasi } from "@/components/riwayat";
import { useData, useSesi } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/petani/")({
  component: BerandaPetani,
  head: () => ({
    meta: [
      { title: "Beranda Petani — SiCabai" },
      { name: "description", content: "Ringkasan monitoring, informasi hama dan penyakit, serta perkembangan tanaman cabai Anda." },
      { property: "og:title", content: "Beranda Petani — SiCabai" },
      { property: "og:description", content: "Ringkasan monitoring, informasi hama dan penyakit, serta perkembangan tanaman cabai Anda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function BerandaPetani() {
  const sesi = useSesi();
  const { gangguan, laporan, monitoring } = useData();
  const [terbuka, setTerbuka] = useState<string | null>(null);

  const milikLaporan = laporan
    .filter((l) => l.petaniId === sesi?.id)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const milikMonitoring = monitoring
    .filter((m) => m.petaniId === sesi?.id)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const terakhir = milikMonitoring[0];

  return (
    <div className="space-y-6">
      <section className="bg-gradient-primary rounded-3xl px-6 py-8 text-primary-foreground sm:px-10 sm:py-10">
        <p className="text-sm font-medium text-primary-foreground/80">Selamat datang kembali,</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {sesi?.nama ?? "Petani"}
        </h1>
        <p className="mt-3 max-w-xl text-sm text-primary-foreground/85 sm:text-base">
          Kenali gangguan pada tanaman cabai Anda, ikuti panduan budidaya, dan catat perkembangan
          tanaman secara rutin.
        </p>
      </section>

      <section aria-label="Ringkasan" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KartuStatistik ikon={Activity} label="Catatan monitoring" nilai={milikMonitoring.length} />
        <KartuStatistik ikon={ClipboardList} label="Laporan identifikasi" nilai={milikLaporan.length} nada="biru" />
        <KartuStatistik ikon={Sun} label="Usia tanaman terakhir" nilai={terakhir ? `${terakhir.usiaTanaman} hari` : "-"} nada="kuning" />
        <KartuStatistik ikon={Ruler} label="Tinggi tanaman terakhir" nilai={terakhir ? `${terakhir.tinggiCm} cm` : "-"} />
      </section>

      <section aria-label="Menu" className="grid gap-4 md:grid-cols-2">
        <Link
          to="/petani/identifikasi"
          className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-colors hover:border-primary"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-chili/10 text-chili">
            <ScanSearch className="size-7" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-lg font-bold text-foreground">Identifikasi Hama dan Penyakit</span>
            <span className="block text-sm text-muted-foreground">Cocokkan gejala pada tanaman untuk mengetahui kemungkinan gangguan.</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden="true" />
        </Link>
        <Link
          to="/petani/budidaya"
          className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-colors hover:border-primary"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Sprout className="size-7" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-lg font-bold text-foreground">Panduan Pengembangan Tanaman</span>
            <span className="block text-sm text-muted-foreground">Langkah budidaya dari persiapan lahan hingga panen, serta catatan monitoring.</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden="true" />
        </Link>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Kartu>
          <h2 className="text-lg font-bold text-foreground">Informasi Hama dan Penyakit</h2>
          <p className="text-sm text-muted-foreground">Ketuk nama untuk melihat gejala dan penanganan awal.</p>
          <div className="mt-4 space-y-2">
            {gangguan.length === 0 ? <Kosong teks="Belum ada data hama dan penyakit." /> : null}
            {gangguan.map((g) => {
              const buka = terbuka === g.id;
              return (
                <div key={g.id} className="rounded-xl border border-border">
                  <button
                    type="button"
                    aria-expanded={buka}
                    onClick={() => setTerbuka(buka ? null : g.id)}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-3 text-left"
                  >
                    <span className="truncate font-semibold text-foreground">{g.nama}</span>
                    <Lencana nada={nadaKategori(g.kategori)}>{g.kategori}</Lencana>
                    <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", buka && "rotate-180")} aria-hidden="true" />
                  </button>
                  {buka ? (
                    <div className="space-y-3 border-t border-border px-4 py-3 text-sm">
                      {g.deskripsi ? <p className="text-foreground">{g.deskripsi}</p> : null}
                      <div>
                        <p className="font-semibold text-foreground">Gejala</p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
                          {g.gejala.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">Penyebab dan faktor pemicu</p>
                        <p className="mt-1 text-muted-foreground">{g.penyebab}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">Penanganan awal</p>
                        <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-muted-foreground">
                          {g.penanganan.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Kartu>

        <Kartu>
          <h2 className="text-lg font-bold text-foreground">Perkembangan Tanaman</h2>
          <p className="text-sm text-muted-foreground">Catatan monitoring terbaru Anda.</p>
          <div className="mt-4">
            {terakhir ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Lencana nada={nadaKondisi(terakhir.kondisiTanaman)}>{terakhir.kondisiTanaman}</Lencana>
                  <span className="text-xs text-muted-foreground">{formatTanggal(terakhir.tanggal)}</span>
                </div>
                <p className="text-sm text-foreground">{terakhir.catatan || "Tidak ada catatan."}</p>
                <p className="text-sm text-muted-foreground">Perawatan: {terakhir.aktivitas.join(", ") || "-"}</p>
                <div className="space-y-2 border-t border-border pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tinggi tanaman (cm)</p>
                  {[...milikMonitoring].reverse().slice(-5).map((m) => (
                    <div key={m.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-xs">
                      <span className="text-muted-foreground">{m.usiaTanaman} hari</span>
                      <div className="h-2 rounded-full bg-muted">
                        <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(100, m.tinggiCm)}%` }} />
                      </div>
                      <span className="text-right font-semibold text-foreground">{m.tinggiCm}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <Kosong teks="Belum ada catatan monitoring." />
            )}
          </div>
          <Link
            to="/petani/budidaya"
            search={{ tab: "monitoring" }}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Catat perkembangan baru <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Kartu>
      </div>

      <Kartu>
        <h2 className="text-lg font-bold text-foreground">Riwayat Identifikasi Terbaru</h2>
        <div className="mt-4">
          <RiwayatIdentifikasi daftar={milikLaporan.slice(0, 3)} />
        </div>
      </Kartu>
    </div>
  );
}
