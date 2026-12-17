import { describe, expect, it } from "vitest";
import { GANGGUAN_AWAL } from "@/data/seed";
import { cocokkanGejala } from "@/lib/identifikasi";

describe("Pencocokan gejala", () => {
  it("menempatkan gangguan dengan gejala paling banyak cocok di urutan pertama", () => {
    const hasil = cocokkanGejala(
      ["Bercak cokelat kehitaman melekuk pada buah", "Buah busuk lalu mengering", "Daun menguning"],
      GANGGUAN_AWAL,
    );
    expect(hasil[0]?.nama).toBe("Antraknosa (Patek)");
    expect(hasil[0]?.jumlahCocok).toBe(2);
    expect(hasil.map((h) => h.nama)).toContain("Kutu Kebul");
    expect(hasil.map((h) => h.nama)).not.toContain("Thrips");
  });

  it("tidak menampilkan kemungkinan apa pun bila tidak ada gejala yang cocok", () => {
    expect(cocokkanGejala([], GANGGUAN_AWAL)).toEqual([]);
    expect(cocokkanGejala(["Gejala yang tidak dikenal"], GANGGUAN_AWAL)).toEqual([]);
  });
});
