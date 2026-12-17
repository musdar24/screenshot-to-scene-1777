// Komponen tampilan kecil yang dipakai berulang di semua halaman.
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Kategori, Keparahan, KondisiTanaman, StatusLaporan } from "@/data/types";

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9 shrink-0", className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <path
        d="M42 12c-5 1-8 4-9 9"
        className="stroke-primary-glow"
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M32 20c10 1 15 9 13 19-2 9-10 14-23 14 6-3 8-8 8-14 0-7-1-13 2-19z"
        className="fill-primary-foreground"
      />
    </svg>
  );
}

type Varian = "utama" | "garis" | "polos" | "bahaya";
const kelasVarian: Record<Varian, string> = {
  utama: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
  garis: "border border-input bg-card text-foreground hover:bg-accent",
  polos: "text-foreground hover:bg-accent",
  bahaya: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
};

export function Tombol({
  varian = "utama",
  kecil = false,
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { varian?: Varian; kecil?: boolean }) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
        kecil ? "h-9 px-3 text-sm" : "h-11 px-5 text-sm",
        kelasVarian[varian],
        className,
      )}
      {...props}
    />
  );
}

export function Kartu({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-soft", className)}>
      {children}
    </div>
  );
}

export function JudulHalaman({ judul, keterangan }: { judul: string; keterangan: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{judul}</h1>
      <p className="mt-1 text-sm text-muted-foreground sm:text-base">{keterangan}</p>
    </div>
  );
}

type Nada = "hijau" | "merah" | "kuning" | "biru" | "netral";
const kelasNada: Record<Nada, string> = {
  hijau: "bg-primary/10 text-primary",
  merah: "bg-chili/10 text-chili",
  kuning: "bg-warning/15 text-warning",
  biru: "bg-info/10 text-info",
  netral: "bg-muted text-muted-foreground",
};

export function Lencana({ nada = "netral", children }: { nada?: Nada; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold",
        kelasNada[nada],
      )}
    >
      {children}
    </span>
  );
}

export const nadaStatus = (s: StatusLaporan): Nada =>
  s === "Baru" ? "biru" : s === "Ditinjau" ? "kuning" : "hijau";
export const nadaKategori = (k: Kategori): Nada => (k === "Hama" ? "kuning" : "merah");
export const nadaKeparahan = (k: Keparahan): Nada =>
  k === "Ringan" ? "hijau" : k === "Sedang" ? "kuning" : "merah";
export const nadaKondisi = (k: KondisiTanaman): Nada =>
  k === "Sehat" ? "hijau" : k === "Cukup Sehat" ? "biru" : k === "Kurang Sehat" ? "kuning" : "merah";

export function KartuStatistik({
  ikon: Ikon,
  label,
  nilai,
  nada = "hijau",
}: {
  ikon: LucideIcon;
  label: string;
  nilai: string | number;
  nada?: Nada;
}) {
  return (
    <Kartu className="flex items-center gap-4">
      <div className={cn("grid size-12 shrink-0 place-items-center rounded-xl", kelasNada[nada])}>
        <Ikon className="size-6" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold leading-tight text-foreground">{nilai}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </Kartu>
  );
}

export const kelasInput =
  "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-2 focus:outline-ring/40";

export function Isian({
  label,
  petunjuk,
  children,
}: {
  label: string;
  petunjuk?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-foreground">{label}</span>
      {children}
      {petunjuk ? <span className="mt-1 block text-xs text-muted-foreground">{petunjuk}</span> : null}
    </label>
  );
}

export function Modal({
  judul,
  onTutup,
  children,
}: {
  judul: string;
  onTutup: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (e.key === "Escape") onTutup();
    };
    document.addEventListener("keydown", tekan);
    return () => document.removeEventListener("keydown", tekan);
  }, [onTutup]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 sm:items-center sm:p-4"
      onClick={onTutup}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={judul}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-card shadow-xl sm:max-w-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-card px-5 py-4">
          <h2 className="truncate text-lg font-bold text-foreground">{judul}</h2>
          <button
            type="button"
            onClick={onTutup}
            aria-label="Tutup"
            className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-accent"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Kosong({ teks }: { teks: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/50 px-4 py-8 text-center text-sm text-muted-foreground">
      {teks}
    </div>
  );
}

export function Rincian({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm text-foreground">{children}</dd>
    </div>
  );
}

export const kelasTab = (aktif: boolean) =>
  cn(
    "inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
    aktif ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-accent",
  );

export function formatTanggal(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function MemuatHalaman() {
  return (
    <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">
      Memuat…
    </div>
  );
}
