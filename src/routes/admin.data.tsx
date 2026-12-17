import { useState, type FormEvent } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { BookOpen, Bug, Microscope, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Isian, JudulHalaman, Kartu, Kosong, Lencana, Modal, Tombol, kelasInput, kelasTab, nadaKategori } from "@/components/kit";
import type { Gangguan, Kategori, Panduan } from "@/data/types";
import {
  hapusGangguan,
  hapusPanduan,
  idBaru,
  resetData,
  simpanGangguan,
  simpanPanduan,
  useData,
} from "@/lib/store";

type Tab = "hama" | "penyakit" | "panduan";

export const Route = createFileRoute("/admin/data")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } =>
    typeof search["tab"] === "string" ? { tab: search["tab"] } : {},
  component: KelolaData,
  head: () => ({
    meta: [
      { title: "Kelola Data Hama, Penyakit & Panduan — SiCabai" },
      { name: "description", content: "Tambah, ubah, dan hapus data hama, penyakit, serta panduan budidaya cabai." },
      { property: "og:title", content: "Kelola Data Hama, Penyakit & Panduan — SiCabai" },
      { property: "og:description", content: "Tambah, ubah, dan hapus data hama, penyakit, serta panduan budidaya cabai." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

const TAB: { id: Tab; label: string; ikon: typeof Bug }[] = [
  { id: "hama", label: "Data Hama", ikon: Bug },
  { id: "penyakit", label: "Data Penyakit", ikon: Microscope },
  { id: "panduan", label: "Panduan Budidaya", ikon: BookOpen },
];

const keBaris = (teks: string) =>
  teks
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

type Hapus = { jenis: "gangguan" | "panduan"; id: string; nama: string };

function KelolaData() {
  const { tab: tabUrl } = Route.useSearch();
  const tab: Tab = tabUrl === "penyakit" || tabUrl === "panduan" ? tabUrl : "hama";
  const { gangguan, panduan } = useData();
  const [formGangguan, setFormGangguan] = useState<Gangguan | null>(null);
  const [formPanduan, setFormPanduan] = useState<Panduan | null>(null);
  const [hapus, setHapus] = useState<Hapus | null>(null);
  const [reset, setReset] = useState(false);

  const kategori: Kategori = tab === "penyakit" ? "Penyakit" : "Hama";
  const daftar = gangguan.filter((g) => g.kategori === kategori);
  const daftarPanduan = [...panduan].sort((a, b) => a.urutan - b.urutan);

  function tambah() {
    if (tab === "panduan") {
      setFormPanduan({
        id: "",
        urutan: Math.max(0, ...panduan.map((p) => p.urutan)) + 1,
        judul: "",
        ringkasan: "",
        langkah: [],
      });
    } else {
      setFormGangguan({ id: "", nama: "", kategori, deskripsi: "", gejala: [], penyebab: "", penanganan: [] });
    }
  }

  function konfirmasiHapus() {
    if (!hapus) return;
    if (hapus.jenis === "gangguan") hapusGangguan(hapus.id);
    else hapusPanduan(hapus.id);
    toast.success(`"${hapus.nama}" dihapus`);
    setHapus(null);
  }

  const labelTambah =
    tab === "panduan" ? "Tambah Panduan" : tab === "penyakit" ? "Tambah Penyakit" : "Tambah Hama";

  return (
    <>
      <JudulHalaman
        judul="Kelola Data"
        keterangan="Atur data hama, penyakit, gejala, penanganan awal, dan panduan budidaya yang dilihat petani."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1">
          {TAB.map(({ id, label, ikon: Ikon }) => (
            <Link key={id} to="/admin/data" search={{ tab: id }} className={kelasTab(tab === id)}>
              <Ikon className="size-4" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Tombol varian="garis" kecil onClick={() => setReset(true)}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Kembalikan data contoh
          </Tombol>
          <Tombol kecil onClick={tambah}>
            <Plus className="size-4" aria-hidden="true" />
            {labelTambah}
          </Tombol>
        </div>
      </div>

      <Kartu className="p-0">
        {tab === "panduan" ? (
          daftarPanduan.length === 0 ? (
            <div className="p-5">
              <Kosong teks="Belum ada panduan budidaya." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Tahap</th>
                    <th className="px-5 py-3 font-semibold">Judul</th>
                    <th className="px-5 py-3 font-semibold">Ringkasan</th>
                    <th className="px-5 py-3 font-semibold">Langkah</th>
                    <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {daftarPanduan.map((p) => (
                    <tr key={p.id} className="border-t border-border align-top">
                      <td className="px-5 py-4 font-semibold text-primary">{p.urutan}</td>
                      <td className="px-5 py-4 font-semibold text-foreground">{p.judul}</td>
                      <td className="px-5 py-4 text-muted-foreground">{p.ringkasan}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">{p.langkah.length} langkah</td>
                      <td className="px-5 py-4">
                        <AksiBaris
                          nama={p.judul}
                          onUbah={() => setFormPanduan(p)}
                          onHapus={() => setHapus({ jenis: "panduan", id: p.id, nama: p.judul })}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : daftar.length === 0 ? (
          <div className="p-5">
            <Kosong teks={`Belum ada data ${kategori.toLowerCase()}.`} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-semibold">Nama</th>
                  <th className="px-5 py-3 font-semibold">Gejala</th>
                  <th className="px-5 py-3 font-semibold">Penyebab / faktor pemicu</th>
                  <th className="px-5 py-3 font-semibold">Penanganan awal</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {daftar.map((g) => (
                  <tr key={g.id} className="border-t border-border align-top">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-foreground">{g.nama}</p>
                      <div className="mt-1">
                        <Lencana nada={nadaKategori(g.kategori)}>{g.kategori}</Lencana>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      <ul className="list-disc space-y-0.5 pl-4">
                        {g.gejala.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">{g.penyebab}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">{g.penanganan.length} langkah</td>
                    <td className="px-5 py-4">
                      <AksiBaris
                        nama={g.nama}
                        onUbah={() => setFormGangguan(g)}
                        onHapus={() => setHapus({ jenis: "gangguan", id: g.id, nama: g.nama })}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Kartu>

      {formGangguan ? <FormGangguan awal={formGangguan} onTutup={() => setFormGangguan(null)} /> : null}
      {formPanduan ? <FormPanduan awal={formPanduan} onTutup={() => setFormPanduan(null)} /> : null}

      {hapus ? (
        <Modal judul="Hapus data" onTutup={() => setHapus(null)}>
          <p className="text-sm text-foreground">
            Yakin ingin menghapus <strong>{hapus.nama}</strong>? Data yang dihapus tidak lagi tampil
            untuk petani.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Tombol varian="garis" onClick={() => setHapus(null)}>
              Batal
            </Tombol>
            <Tombol varian="bahaya" onClick={konfirmasiHapus}>
              Ya, hapus
            </Tombol>
          </div>
        </Modal>
      ) : null}

      {reset ? (
        <Modal judul="Kembalikan data contoh" onTutup={() => setReset(false)}>
          <p className="text-sm text-foreground">
            Semua data hama, penyakit, panduan, dan laporan akan kembali ke data contoh awal.
            Perubahan dan laporan baru akan hilang.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Tombol varian="garis" onClick={() => setReset(false)}>
              Batal
            </Tombol>
            <Tombol
              varian="bahaya"
              onClick={() => {
                resetData();
                setReset(false);
                toast.success("Data dikembalikan ke data contoh");
              }}
            >
              Ya, kembalikan
            </Tombol>
          </div>
        </Modal>
      ) : null}
    </>
  );
}

function AksiBaris({ nama, onUbah, onHapus }: { nama: string; onUbah: () => void; onHapus: () => void }) {
  return (
    <div className="flex justify-end gap-1">
      <button
        type="button"
        onClick={onUbah}
        aria-label={`Ubah ${nama}`}
        className="grid size-9 place-items-center rounded-lg text-primary hover:bg-accent"
      >
        <Pencil className="size-4" />
      </button>
      <button
        type="button"
        onClick={onHapus}
        aria-label={`Hapus ${nama}`}
        className="grid size-9 place-items-center rounded-lg text-chili hover:bg-chili/10"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

function FormGangguan({ awal, onTutup }: { awal: Gangguan; onTutup: () => void }) {
  const [nama, setNama] = useState(awal.nama);
  const [kategori, setKategori] = useState<Kategori>(awal.kategori);
  const [deskripsi, setDeskripsi] = useState(awal.deskripsi);
  const [gejala, setGejala] = useState(awal.gejala.join("\n"));
  const [penyebab, setPenyebab] = useState(awal.penyebab);
  const [penanganan, setPenanganan] = useState(awal.penanganan.join("\n"));
  const baru = awal.id === "";

  function kirim(e: FormEvent) {
    e.preventDefault();
    const daftarGejala = keBaris(gejala);
    if (daftarGejala.length === 0) {
      toast.error("Isi minimal satu gejala");
      return;
    }
    simpanGangguan({
      id: baru ? idBaru("g") : awal.id,
      nama: nama.trim(),
      kategori,
      deskripsi: deskripsi.trim(),
      gejala: daftarGejala,
      penyebab: penyebab.trim(),
      penanganan: keBaris(penanganan),
    });
    toast.success(baru ? "Data ditambahkan" : "Perubahan disimpan");
    onTutup();
  }

  return (
    <Modal judul={baru ? `Tambah ${kategori}` : `Ubah ${awal.nama}`} onTutup={onTutup}>
      <form onSubmit={kirim} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Isian label="Nama">
            <input required value={nama} onChange={(e) => setNama(e.target.value)} className={kelasInput} />
          </Isian>
          <Isian label="Kategori">
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value === "Penyakit" ? "Penyakit" : "Hama")}
              className={kelasInput}
            >
              <option value="Hama">Hama</option>
              <option value="Penyakit">Penyakit</option>
            </select>
          </Isian>
        </div>
        <Isian label="Keterangan singkat">
          <textarea rows={2} value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} className={kelasInput} />
        </Isian>
        <Isian label="Gejala" petunjuk="Tulis satu gejala per baris. Gejala ini menjadi pilihan di formulir identifikasi petani.">
          <textarea rows={5} value={gejala} onChange={(e) => setGejala(e.target.value)} className={kelasInput} />
        </Isian>
        <Isian label="Penyebab atau faktor pemicu">
          <textarea required rows={2} value={penyebab} onChange={(e) => setPenyebab(e.target.value)} className={kelasInput} />
        </Isian>
        <Isian label="Penanganan awal" petunjuk="Tulis satu langkah per baris.">
          <textarea required rows={5} value={penanganan} onChange={(e) => setPenanganan(e.target.value)} className={kelasInput} />
        </Isian>
        <div className="flex justify-end gap-2 pt-2">
          <Tombol varian="garis" onClick={onTutup}>
            Batal
          </Tombol>
          <Tombol type="submit">Simpan</Tombol>
        </div>
      </form>
    </Modal>
  );
}

function FormPanduan({ awal, onTutup }: { awal: Panduan; onTutup: () => void }) {
  const [judul, setJudul] = useState(awal.judul);
  const [urutan, setUrutan] = useState(String(awal.urutan));
  const [ringkasan, setRingkasan] = useState(awal.ringkasan);
  const [langkah, setLangkah] = useState(awal.langkah.join("\n"));
  const baru = awal.id === "";

  function kirim(e: FormEvent) {
    e.preventDefault();
    const daftarLangkah = keBaris(langkah);
    if (daftarLangkah.length === 0) {
      toast.error("Isi minimal satu langkah");
      return;
    }
    simpanPanduan({
      id: baru ? idBaru("p") : awal.id,
      urutan: Math.max(1, Math.round(Number(urutan)) || 1),
      judul: judul.trim(),
      ringkasan: ringkasan.trim(),
      langkah: daftarLangkah,
    });
    toast.success(baru ? "Panduan ditambahkan" : "Perubahan disimpan");
    onTutup();
  }

  return (
    <Modal judul={baru ? "Tambah Panduan" : `Ubah ${awal.judul}`} onTutup={onTutup}>
      <form onSubmit={kirim} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <Isian label="Judul panduan">
            <input required value={judul} onChange={(e) => setJudul(e.target.value)} className={kelasInput} />
          </Isian>
          <Isian label="Tahap ke-">
            <input type="number" min={1} required value={urutan} onChange={(e) => setUrutan(e.target.value)} className={kelasInput} />
          </Isian>
        </div>
        <Isian label="Ringkasan">
          <textarea required rows={2} value={ringkasan} onChange={(e) => setRingkasan(e.target.value)} className={kelasInput} />
        </Isian>
        <Isian label="Langkah-langkah" petunjuk="Tulis satu langkah per baris.">
          <textarea rows={6} value={langkah} onChange={(e) => setLangkah(e.target.value)} className={kelasInput} />
        </Isian>
        <div className="flex justify-end gap-2 pt-2">
          <Tombol varian="garis" onClick={onTutup}>
            Batal
          </Tombol>
          <Tombol type="submit">Simpan</Tombol>
        </div>
      </form>
    </Modal>
  );
}
