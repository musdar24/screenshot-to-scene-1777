import { useState, type FormEvent } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Activity, ClipboardList, Eye } from "lucide-react";
import { toast } from "sonner";
import {
  Isian,
  JudulHalaman,
  Kartu,
  Kosong,
  Lencana,
  Modal,
  Rincian,
  Tombol,
  formatTanggal,
  kelasInput,
  kelasTab,
  nadaKategori,
  nadaKeparahan,
  nadaKondisi,
  nadaStatus,
} from "@/components/kit";
import { PILIHAN_STATUS } from "@/data/seed";
import type { LaporanIdentifikasi, Monitoring, StatusLaporan } from "@/data/types";
import { perbaruiLaporan, perbaruiMonitoring, useData } from "@/lib/store";

export const Route = createFileRoute("/admin/laporan")({
  validateSearch: (search: Record<string, unknown>): { tab?: string; status?: string } => ({
    ...(typeof search["tab"] === "string" ? { tab: search["tab"] } : {}),
    ...(typeof search["status"] === "string" ? { status: search["status"] } : {}),
  }),
  component: KelolaLaporan,
  head: () => ({
    meta: [
      { title: "Kelola Laporan Petani — SiCabai" },
      { name: "description", content: "Tinjau laporan identifikasi dan perkembangan tanaman dari petani." },
      { property: "og:title", content: "Kelola Laporan Petani — SiCabai" },
      { property: "og:description", content: "Tinjau laporan identifikasi dan perkembangan tanaman dari petani." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

const keStatus = (nilai: string | undefined): StatusLaporan | null =>
  PILIHAN_STATUS.find((s) => s === nilai) ?? null;

type Pilihan =
  | { jenis: "identifikasi"; data: LaporanIdentifikasi }
  | { jenis: "monitoring"; data: Monitoring };

function KelolaLaporan() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tab = search.tab === "monitoring" ? "monitoring" : "identifikasi";
  const status = keStatus(search.status);
  const { laporan, monitoring } = useData();
  const [pilihan, setPilihan] = useState<Pilihan | null>(null);

  const urut = <T extends { tanggal: string; status: StatusLaporan }>(daftar: T[]) =>
    daftar
      .filter((x) => !status || x.status === status)
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const daftarLaporan = urut([...laporan]);
  const daftarMonitoring = urut([...monitoring]);

  return (
    <>
      <JudulHalaman
        judul="Kelola Laporan"
        keterangan="Lihat laporan dari petani, beri catatan tindak lanjut, dan ubah status laporan."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1">
          <Link to="/admin/laporan" search={{ tab: "identifikasi" }} className={kelasTab(tab === "identifikasi")}>
            <ClipboardList className="size-4" aria-hidden="true" />
            Laporan Identifikasi ({laporan.length})
          </Link>
          <Link to="/admin/laporan" search={{ tab: "monitoring" }} className={kelasTab(tab === "monitoring")}>
            <Activity className="size-4" aria-hidden="true" />
            Laporan Perkembangan ({monitoring.length})
          </Link>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          Status
          <select
            value={status ?? ""}
            onChange={(e) =>
              void navigate({
                to: ".",
                search: { tab, ...(e.target.value ? { status: e.target.value } : {}) },
              })
            }
            className={`${kelasInput} w-auto py-2`}
          >
            <option value="">Semua</option>
            {PILIHAN_STATUS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Kartu className="p-0">
        {tab === "identifikasi" ? (
          daftarLaporan.length === 0 ? (
            <div className="p-5">
              <Kosong teks="Tidak ada laporan identifikasi untuk pilihan ini." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Tanggal</th>
                    <th className="px-5 py-3 font-semibold">Petani & lokasi lahan</th>
                    <th className="px-5 py-3 font-semibold">Gejala ditemukan</th>
                    <th className="px-5 py-3 font-semibold">Kemungkinan</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {daftarLaporan.map((l) => (
                    <tr key={l.id} className="border-t border-border align-top">
                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">{formatTanggal(l.tanggal)}</td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-foreground">{l.namaPetani}</p>
                        <p className="text-muted-foreground">{l.lokasi}</p>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {l.gejala.slice(0, 2).join("; ")}
                        {l.gejala.length > 2 ? ` (+${l.gejala.length - 2} lainnya)` : ""}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-foreground">{l.hasil[0]?.nama ?? "Belum dikenali"}</p>
                        <div className="mt-1">
                          <Lencana nada={nadaKeparahan(l.keparahan)}>{l.keparahan}</Lencana>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Lencana nada={nadaStatus(l.status)}>{l.status}</Lencana>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Tombol varian="garis" kecil onClick={() => setPilihan({ jenis: "identifikasi", data: l })}>
                          <Eye className="size-4" aria-hidden="true" />
                          Tinjau
                        </Tombol>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : daftarMonitoring.length === 0 ? (
          <div className="p-5">
            <Kosong teks="Tidak ada laporan perkembangan untuk pilihan ini." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-semibold">Tanggal</th>
                  <th className="px-5 py-3 font-semibold">Petani & lokasi lahan</th>
                  <th className="px-5 py-3 font-semibold">Usia</th>
                  <th className="px-5 py-3 font-semibold">Kondisi</th>
                  <th className="px-5 py-3 font-semibold">Aktivitas perawatan</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {daftarMonitoring.map((m) => (
                  <tr key={m.id} className="border-t border-border align-top">
                    <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">{formatTanggal(m.tanggal)}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-foreground">{m.namaPetani}</p>
                      <p className="text-muted-foreground">{m.lokasi}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-foreground">{m.usiaTanaman} hari</td>
                    <td className="px-5 py-4">
                      <Lencana nada={nadaKondisi(m.kondisiTanaman)}>{m.kondisiTanaman}</Lencana>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">{m.aktivitas.join(", ") || "-"}</td>
                    <td className="px-5 py-4">
                      <Lencana nada={nadaStatus(m.status)}>{m.status}</Lencana>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Tombol varian="garis" kecil onClick={() => setPilihan({ jenis: "monitoring", data: m })}>
                        <Eye className="size-4" aria-hidden="true" />
                        Tinjau
                      </Tombol>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Kartu>

      {pilihan ? <TinjauLaporan pilihan={pilihan} onTutup={() => setPilihan(null)} /> : null}
    </>
  );
}

function TinjauLaporan({ pilihan, onTutup }: { pilihan: Pilihan; onTutup: () => void }) {
  const { data } = pilihan;
  const [status, setStatus] = useState<StatusLaporan>(data.status);
  const [tindakLanjut, setTindakLanjut] = useState(data.tindakLanjut);

  function simpan(e: FormEvent) {
    e.preventDefault();
    const ubah = { status, tindakLanjut: tindakLanjut.trim() };
    if (pilihan.jenis === "identifikasi") perbaruiLaporan(data.id, ubah);
    else perbaruiMonitoring(data.id, ubah);
    toast.success("Laporan diperbarui");
    onTutup();
  }

  return (
    <Modal
      judul={pilihan.jenis === "identifikasi" ? "Laporan Identifikasi" : "Laporan Perkembangan"}
      onTutup={onTutup}
    >
      <dl className="grid gap-4 sm:grid-cols-2">
        <Rincian label="Nama petani">{data.namaPetani}</Rincian>
        <Rincian label="Lokasi lahan">{data.lokasi}</Rincian>
        <Rincian label="Tanggal">{formatTanggal(data.tanggal)}</Rincian>
        <Rincian label="Usia tanaman">{data.usiaTanaman} hari setelah tanam</Rincian>
        <Rincian label="Kondisi daun">{data.kondisiDaun}</Rincian>
        <Rincian label="Kondisi batang">{data.kondisiBatang}</Rincian>
        <Rincian label="Kondisi buah">{data.kondisiBuah}</Rincian>
        {pilihan.jenis === "identifikasi" ? (
          <Rincian label="Tingkat keparahan">
            <Lencana nada={nadaKeparahan(pilihan.data.keparahan)}>{pilihan.data.keparahan}</Lencana>
          </Rincian>
        ) : (
          <>
            <Rincian label="Kondisi tanaman">
              <Lencana nada={nadaKondisi(pilihan.data.kondisiTanaman)}>{pilihan.data.kondisiTanaman}</Lencana>
            </Rincian>
            <Rincian label="Tinggi tanaman">{pilihan.data.tinggiCm} cm</Rincian>
            <Rincian label="Aktivitas perawatan">{pilihan.data.aktivitas.join(", ") || "-"}</Rincian>
          </>
        )}
      </dl>

      {pilihan.jenis === "identifikasi" ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Gejala yang ditemukan</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-sm text-foreground">
              {pilihan.data.gejala.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Hasil identifikasi awal</p>
            {pilihan.data.hasil.length === 0 ? (
              <p className="mt-1 text-sm text-muted-foreground">Tidak ada data yang cocok.</p>
            ) : (
              <ul className="mt-1 space-y-1.5 text-sm">
                {pilihan.data.hasil.map((h) => (
                  <li key={h.gangguanId} className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-foreground">{h.nama}</span>
                    <Lencana nada={nadaKategori(h.kategori)}>{h.kategori}</Lencana>
                    <span className="text-muted-foreground">{h.persen}% cocok</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}

      <div className="mt-4">
        <Rincian label={pilihan.jenis === "identifikasi" ? "Catatan tambahan petani" : "Catatan perkembangan"}>
          {data.catatan || "-"}
        </Rincian>
      </div>

      <form onSubmit={simpan} className="mt-5 space-y-4 rounded-xl bg-secondary p-4">
        <Isian label="Status laporan">
          <select
            value={status}
            onChange={(e) => setStatus(keStatus(e.target.value) ?? "Baru")}
            className={kelasInput}
          >
            {PILIHAN_STATUS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Isian>
        <Isian label="Catatan tindak lanjut" petunjuk="Catatan ini akan terlihat oleh petani di riwayatnya.">
          <textarea
            rows={3}
            value={tindakLanjut}
            onChange={(e) => setTindakLanjut(e.target.value)}
            placeholder="Contoh: Pasang perangkap lekat kuning, penyuluh berkunjung hari Jumat."
            className={kelasInput}
          />
        </Isian>
        <div className="flex justify-end gap-2">
          <Tombol varian="garis" onClick={onTutup}>
            Tutup
          </Tombol>
          <Tombol type="submit">Simpan perubahan</Tombol>
        </div>
      </form>
    </Modal>
  );
}
