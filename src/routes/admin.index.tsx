import { createFileRoute } from "@tanstack/react-router";
import { Activity, Bug, ClipboardList, Microscope, Sprout } from "lucide-react";
import { JudulHalaman, Kartu, KartuStatistik, Kosong, Lencana, formatTanggal, nadaStatus } from "@/components/kit";
import { PILIHAN_KONDISI } from "@/data/seed";
import { useData } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  component: DasborAdmin,
  head: () => ({
    meta: [
      { title: "Dasbor Admin — SiCabai" },
      { name: "description", content: "Ringkasan laporan identifikasi dan perkembangan tanaman cabai." },
      { property: "og:title", content: "Dasbor Admin — SiCabai" },
      { property: "og:description", content: "Ringkasan laporan identifikasi dan perkembangan tanaman cabai." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

const kunciBulan = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;

function DasborAdmin() {
  const { laporan, monitoring } = useData();

  const laporanHama = laporan.filter((l) => l.hasil[0]?.kategori === "Hama").length;
  const laporanPenyakit = laporan.filter((l) => l.hasil[0]?.kategori === "Penyakit").length;
  const dataTanaman = new Set(
    [...laporan, ...monitoring].map((x) => `${x.petaniId}|${x.lokasi.trim().toLowerCase()}`),
  ).size;

  // Enam bulan terakhir untuk grafik.
  const sekarang = new Date();
  const bulan = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(sekarang.getFullYear(), sekarang.getMonth() - (5 - i), 1);
    const kunci = kunciBulan(d);
    return {
      label: d.toLocaleDateString("id-ID", { month: "short" }),
      identifikasi: laporan.filter((l) => kunciBulan(new Date(l.tanggal)) === kunci).length,
      monitoring: monitoring.filter((m) => kunciBulan(new Date(m.tanggal)) === kunci).length,
    };
  });
  const tertinggi = Math.max(1, ...bulan.flatMap((b) => [b.identifikasi, b.monitoring]));

  const hitungGangguan = new Map<string, number>();
  for (const l of laporan) {
    const nama = l.hasil[0]?.nama;
    if (nama) hitungGangguan.set(nama, (hitungGangguan.get(nama) ?? 0) + 1);
  }
  const gangguanTeratas = [...hitungGangguan.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maksGangguan = Math.max(1, ...gangguanTeratas.map(([, n]) => n));

  const kondisi = PILIHAN_KONDISI.map((k) => ({
    label: k,
    jumlah: monitoring.filter((m) => m.kondisiTanaman === k).length,
  }));
  const warnaKondisi = ["bg-chart-1", "bg-chart-2", "bg-chart-4", "bg-chart-3"];

  const terbaru = [...laporan].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 5);

  return (
    <>
      <JudulHalaman
        judul="Dasbor Admin"
        keterangan="Ringkasan laporan identifikasi dan perkembangan tanaman cabai dari petani."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KartuStatistik ikon={ClipboardList} label="Laporan identifikasi" nilai={laporan.length} />
        <KartuStatistik ikon={Bug} label="Laporan hama" nilai={laporanHama} nada="kuning" />
        <KartuStatistik ikon={Microscope} label="Laporan penyakit" nilai={laporanPenyakit} nada="merah" />
        <KartuStatistik ikon={Sprout} label="Data tanaman (lahan)" nilai={dataTanaman} />
        <KartuStatistik ikon={Activity} label="Laporan perkembangan" nilai={monitoring.length} nada="biru" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Kartu>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-foreground">Grafik laporan 6 bulan terakhir</h2>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-chart-1" /> Identifikasi
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-chart-2" /> Perkembangan
              </span>
            </div>
          </div>
          <div
            role="img"
            aria-label="Grafik batang jumlah laporan identifikasi dan perkembangan per bulan"
            className="mt-6 grid h-56 grid-cols-6 items-end gap-2 border-b border-border sm:gap-4"
          >
            {bulan.map((b) => (
              <div key={b.label} className="flex h-full items-end justify-center gap-1 sm:gap-2">
                {[
                  { n: b.identifikasi, warna: "bg-chart-1" },
                  { n: b.monitoring, warna: "bg-chart-2" },
                ].map((batang) => (
                  <div key={batang.warna} className="flex h-full w-full max-w-9 flex-col justify-end">
                    <span className="mb-1 text-center text-xs font-semibold text-foreground">
                      {batang.n}
                    </span>
                    <div
                      className={cn("rounded-t-md", batang.warna)}
                      style={{ height: `${(batang.n / tertinggi) * 82}%`, minHeight: batang.n ? 6 : 2 }}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-6 gap-2 text-center text-xs text-muted-foreground sm:gap-4">
            {bulan.map((b) => (
              <span key={b.label}>{b.label}</span>
            ))}
          </div>
        </Kartu>

        <div className="grid gap-6">
          <Kartu>
            <h2 className="text-base font-bold text-foreground">Gangguan paling sering dilaporkan</h2>
            <div className="mt-4 space-y-3">
              {gangguanTeratas.length === 0 ? (
                <Kosong teks="Belum ada laporan identifikasi." />
              ) : (
                gangguanTeratas.map(([nama, n]) => (
                  <div key={nama}>
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="min-w-0 truncate font-medium text-foreground">{nama}</span>
                      <span className="font-semibold text-foreground">{n}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-chart-3"
                        style={{ width: `${(n / maksGangguan) * 100}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </Kartu>

          <Kartu>
            <h2 className="text-base font-bold text-foreground">Kondisi tanaman (perkembangan)</h2>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-muted">
              {kondisi.map((k, i) =>
                k.jumlah ? (
                  <div
                    key={k.label}
                    className={warnaKondisi[i] ?? "bg-chart-5"}
                    style={{ width: `${(k.jumlah / Math.max(1, monitoring.length)) * 100}%` }}
                  />
                ) : null,
              )}
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {kondisi.map((k, i) => (
                <li key={k.label} className="flex items-center gap-2">
                  <span className={cn("size-2.5 shrink-0 rounded-full", warnaKondisi[i] ?? "bg-chart-5")} />
                  <span className="min-w-0 truncate text-muted-foreground">{k.label}</span>
                  <span className="ml-auto font-semibold text-foreground">{k.jumlah}</span>
                </li>
              ))}
            </ul>
          </Kartu>
        </div>
      </div>

      <Kartu className="mt-6">
        <h2 className="text-base font-bold text-foreground">Laporan identifikasi terbaru</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-muted-foreground">
              <tr className="border-b border-border">
                <th className="py-2 pr-4 font-semibold">Tanggal</th>
                <th className="py-2 pr-4 font-semibold">Petani</th>
                <th className="py-2 pr-4 font-semibold">Lokasi lahan</th>
                <th className="py-2 pr-4 font-semibold">Kemungkinan</th>
                <th className="py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {terbaru.map((l) => (
                <tr key={l.id} className="border-b border-border last:border-0">
                  <td className="whitespace-nowrap py-3 pr-4 text-muted-foreground">{formatTanggal(l.tanggal)}</td>
                  <td className="py-3 pr-4 font-medium text-foreground">{l.namaPetani}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{l.lokasi}</td>
                  <td className="py-3 pr-4 text-foreground">{l.hasil[0]?.nama ?? "Belum dikenali"}</td>
                  <td className="py-3">
                    <Lencana nada={nadaStatus(l.status)}>{l.status}</Lencana>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Kartu>
    </>
  );
}
