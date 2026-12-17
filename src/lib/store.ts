// Penyimpanan data aplikasi di local storage browser.
// Semua halaman (admin dan petani) membaca dan menulis data yang sama lewat berkas ini.
import { useSyncExternalStore } from "react";
import { AKUN_DEMO, DATA_AWAL } from "@/data/seed";
import type {
  DataAplikasi,
  Gangguan,
  LaporanIdentifikasi,
  Monitoring,
  Panduan,
  Sesi,
} from "@/data/types";

const KUNCI_DATA = "sicabai-data-v1";
const KUNCI_SESI = "sicabai-sesi-v1";

let data: DataAplikasi = DATA_AWAL;
let sesi: Sesi | null = null;
let sudahDimuat = false;
const pendengar = new Set<() => void>();

function bacaDariBrowser() {
  try {
    const mentah = window.localStorage.getItem(KUNCI_DATA);
    data = mentah ? { ...DATA_AWAL, ...(JSON.parse(mentah) as Partial<DataAplikasi>) } : DATA_AWAL;
    const mentahSesi = window.localStorage.getItem(KUNCI_SESI);
    sesi = mentahSesi ? (JSON.parse(mentahSesi) as Sesi) : null;
  } catch {
    data = DATA_AWAL;
    sesi = null;
  }
}

function muat() {
  if (sudahDimuat || typeof window === "undefined") return;
  sudahDimuat = true;
  bacaDariBrowser();
  // Tab lain mengubah data: ikut perbarui tampilan di tab ini.
  window.addEventListener("storage", () => {
    bacaDariBrowser();
    kabari();
  });
}

function kabari() {
  for (const fn of pendengar) fn();
}

function berlangganan(fn: () => void) {
  muat();
  pendengar.add(fn);
  return () => {
    pendengar.delete(fn);
  };
}

function simpanData(baru: DataAplikasi) {
  data = baru;
  try {
    window.localStorage.setItem(KUNCI_DATA, JSON.stringify(baru));
  } catch {
    // Penyimpanan penuh atau diblokir: data tetap dipakai selama halaman terbuka.
  }
  kabari();
}

const ambilData = () => {
  muat();
  return data;
};
const ambilSesi = () => {
  muat();
  return sesi;
};

/** Data aplikasi yang selalu mengikuti perubahan terbaru. */
export function useData(): DataAplikasi {
  return useSyncExternalStore(berlangganan, ambilData, () => DATA_AWAL);
}

/** Pengguna yang sedang masuk, atau null. */
export function useSesi(): Sesi | null {
  return useSyncExternalStore(berlangganan, ambilSesi, () => null);
}

const diam = () => () => {};
/** true setelah halaman aktif di browser (data local storage sudah bisa dibaca). */
export function useSiap(): boolean {
  return useSyncExternalStore(
    diam,
    () => true,
    () => false,
  );
}

export const idBaru = (awalan: string) => `${awalan}-${crypto.randomUUID().slice(0, 8)}`;

// ---------- Akun demo ----------
export function masuk(email: string, sandi: string): Sesi | null {
  const akun = AKUN_DEMO.find(
    (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.sandi === sandi,
  );
  if (!akun) return null;
  sesi = { id: akun.id, nama: akun.nama, peran: akun.peran, lokasi: akun.lokasi };
  window.localStorage.setItem(KUNCI_SESI, JSON.stringify(sesi));
  kabari();
  return sesi;
}

export function keluar() {
  sesi = null;
  window.localStorage.removeItem(KUNCI_SESI);
  kabari();
}

// ---------- Hama, penyakit, dan panduan (admin) ----------
function simpanKeDaftar<T extends { id: string }>(daftar: T[], item: T): T[] {
  return daftar.some((x) => x.id === item.id)
    ? daftar.map((x) => (x.id === item.id ? item : x))
    : [...daftar, item];
}

export function simpanGangguan(item: Gangguan) {
  simpanData({ ...data, gangguan: simpanKeDaftar(data.gangguan, item) });
}
export function hapusGangguan(id: string) {
  simpanData({ ...data, gangguan: data.gangguan.filter((x) => x.id !== id) });
}
export function simpanPanduan(item: Panduan) {
  simpanData({ ...data, panduan: simpanKeDaftar(data.panduan, item) });
}
export function hapusPanduan(id: string) {
  simpanData({ ...data, panduan: data.panduan.filter((x) => x.id !== id) });
}

// ---------- Laporan identifikasi dan monitoring ----------
export function tambahLaporan(item: LaporanIdentifikasi) {
  simpanData({ ...data, laporan: [item, ...data.laporan] });
}
export function perbaruiLaporan(
  id: string,
  ubah: Pick<LaporanIdentifikasi, "status" | "tindakLanjut">,
) {
  simpanData({ ...data, laporan: data.laporan.map((x) => (x.id === id ? { ...x, ...ubah } : x)) });
}
export function tambahMonitoring(item: Monitoring) {
  simpanData({ ...data, monitoring: [item, ...data.monitoring] });
}
export function perbaruiMonitoring(id: string, ubah: Pick<Monitoring, "status" | "tindakLanjut">) {
  simpanData({
    ...data,
    monitoring: data.monitoring.map((x) => (x.id === id ? { ...x, ...ubah } : x)),
  });
}

/** Mengembalikan semua data ke data contoh awal. */
export function resetData() {
  simpanData(DATA_AWAL);
}
