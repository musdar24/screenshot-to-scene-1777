// Bentuk data yang dipakai di seluruh aplikasi.
export type Peran = "admin" | "petani";
export type Kategori = "Hama" | "Penyakit";
export type StatusLaporan = "Baru" | "Ditinjau" | "Selesai";
export type Keparahan = "Ringan" | "Sedang" | "Berat";
export type KondisiTanaman = "Sehat" | "Cukup Sehat" | "Kurang Sehat" | "Sakit";

export interface Akun {
  id: string;
  nama: string;
  email: string;
  sandi: string;
  peran: Peran;
  lokasi: string;
}

export interface Sesi {
  id: string;
  nama: string;
  peran: Peran;
  lokasi: string;
}

export interface Gangguan {
  id: string;
  nama: string;
  kategori: Kategori;
  deskripsi: string;
  gejala: string[];
  penyebab: string;
  penanganan: string[];
}

export interface Panduan {
  id: string;
  urutan: number;
  judul: string;
  ringkasan: string;
  langkah: string[];
}

export interface HasilCocok {
  gangguanId: string;
  nama: string;
  kategori: Kategori;
  gejalaCocok: string[];
  jumlahCocok: number;
  persen: number;
}

export interface LaporanIdentifikasi {
  id: string;
  tanggal: string;
  petaniId: string;
  namaPetani: string;
  lokasi: string;
  usiaTanaman: number;
  kondisiDaun: string;
  kondisiBatang: string;
  kondisiBuah: string;
  gejala: string[];
  keparahan: Keparahan;
  catatan: string;
  hasil: HasilCocok[];
  status: StatusLaporan;
  tindakLanjut: string;
}

export interface Monitoring {
  id: string;
  tanggal: string;
  petaniId: string;
  namaPetani: string;
  lokasi: string;
  usiaTanaman: number;
  tinggiCm: number;
  kondisiTanaman: KondisiTanaman;
  aktivitas: string[];
  kondisiDaun: string;
  kondisiBatang: string;
  kondisiBuah: string;
  catatan: string;
  status: StatusLaporan;
  tindakLanjut: string;
}

export interface DataAplikasi {
  gangguan: Gangguan[];
  panduan: Panduan[];
  laporan: LaporanIdentifikasi[];
  monitoring: Monitoring[];
}
