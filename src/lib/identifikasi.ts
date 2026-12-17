import type { Gangguan, HasilCocok } from "@/data/types";

const rapikan = (teks: string) => teks.trim().toLowerCase();

/**
 * Mencocokkan gejala yang dipilih petani dengan data hama dan penyakit.
 * Hasil diurutkan dari yang paling banyak gejalanya cocok.
 * Ini identifikasi awal, bukan diagnosis pasti.
 */
export function cocokkanGejala(gejalaDipilih: string[], daftar: Gangguan[]): HasilCocok[] {
  const dipilih = new Set(gejalaDipilih.map(rapikan));
  return daftar
    .map((g) => {
      const gejalaCocok = g.gejala.filter((x) => dipilih.has(rapikan(x)));
      return {
        gangguanId: g.id,
        nama: g.nama,
        kategori: g.kategori,
        gejalaCocok,
        jumlahCocok: gejalaCocok.length,
        persen: g.gejala.length ? Math.round((gejalaCocok.length / g.gejala.length) * 100) : 0,
      };
    })
    .filter((h) => h.jumlahCocok > 0)
    .sort(
      (a, b) => b.jumlahCocok - a.jumlahCocok || b.persen - a.persen || a.nama.localeCompare(b.nama),
    );
}

/** Daftar semua gejala unik dari data hama dan penyakit, untuk pilihan di formulir. */
export function semuaGejala(daftar: Gangguan[]): string[] {
  const unik = new Map<string, string>();
  for (const g of daftar) {
    for (const x of g.gejala) {
      const kunci = rapikan(x);
      if (kunci && !unik.has(kunci)) unik.set(kunci, x.trim());
    }
  }
  return [...unik.values()].sort((a, b) => a.localeCompare(b));
}
