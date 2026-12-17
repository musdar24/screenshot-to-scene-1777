// Tampilan riwayat identifikasi dan monitoring milik petani.
import { MessageSquareText } from "lucide-react";
import { Kosong, Lencana, formatTanggal, nadaKeparahan, nadaKondisi, nadaStatus } from "@/components/kit";
import type { LaporanIdentifikasi, Monitoring } from "@/data/types";

function TindakLanjut({ teks }: { teks: string }) {
  if (!teks) return null;
  return (
    <p className="mt-3 flex gap-2 rounded-lg bg-secondary px-3 py-2 text-sm text-secondary-foreground">
      <MessageSquareText className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        <strong>Catatan penyuluh:</strong> {teks}
      </span>
    </p>
  );
}

export function RiwayatIdentifikasi({ daftar }: { daftar: LaporanIdentifikasi[] }) {
  if (daftar.length === 0) return <Kosong teks="Belum ada riwayat identifikasi." />;
  return (
    <ul className="space-y-3">
      {daftar.map((l) => (
        <li key={l.id} className="rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-foreground">{l.hasil[0]?.nama ?? "Belum dikenali"}</p>
            <div className="flex flex-wrap gap-2">
              <Lencana nada={nadaKeparahan(l.keparahan)}>{l.keparahan}</Lencana>
              <Lencana nada={nadaStatus(l.status)}>{l.status}</Lencana>
            </div>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatTanggal(l.tanggal)} · {l.lokasi} · usia {l.usiaTanaman} hari
          </p>
          <p className="mt-2 text-sm text-muted-foreground">Gejala: {l.gejala.join("; ")}</p>
          <TindakLanjut teks={l.tindakLanjut} />
        </li>
      ))}
    </ul>
  );
}

export function RiwayatMonitoring({ daftar }: { daftar: Monitoring[] }) {
  if (daftar.length === 0) return <Kosong teks="Belum ada riwayat monitoring." />;
  return (
    <ul className="space-y-3">
      {daftar.map((m) => (
        <li key={m.id} className="rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-foreground">
              Usia {m.usiaTanaman} hari · tinggi {m.tinggiCm} cm
            </p>
            <div className="flex flex-wrap gap-2">
              <Lencana nada={nadaKondisi(m.kondisiTanaman)}>{m.kondisiTanaman}</Lencana>
              <Lencana nada={nadaStatus(m.status)}>{m.status}</Lencana>
            </div>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatTanggal(m.tanggal)} · {m.lokasi}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Perawatan: {m.aktivitas.join(", ") || "-"}
          </p>
          <p className="text-sm text-muted-foreground">
            Daun: {m.kondisiDaun} · Batang: {m.kondisiBatang} · Buah: {m.kondisiBuah}
          </p>
          {m.catatan ? <p className="mt-2 text-sm text-foreground">{m.catatan}</p> : null}
          <TindakLanjut teks={m.tindakLanjut} />
        </li>
      ))}
    </ul>
  );
}
