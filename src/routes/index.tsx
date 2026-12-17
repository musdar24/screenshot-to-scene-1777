import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Bug, ClipboardList, ShieldCheck, Sprout, Tractor } from "lucide-react";
import { toast } from "sonner";
import { berandaPeran } from "@/components/akses";
import { Isian, Logo, Tombol, kelasInput } from "@/components/kit";
import { AKUN_DEMO } from "@/data/seed";
import { masuk, useSesi, useSiap } from "@/lib/store";

export const Route = createFileRoute("/")({
  component: HalamanMasuk,
  head: () => ({
    meta: [
      { title: "Masuk — SiCabai" },
      {
        name: "description",
        content:
          "Masuk ke Sistem Informasi Identifikasi Hama dan Penyakit serta Pengembangan Tanaman Cabai.",
      },
      { property: "og:title", content: "Masuk — SiCabai" },
      {
        property: "og:description",
        content:
          "Kenali hama dan penyakit cabai, pelajari panduan budidaya, dan catat perkembangan tanaman.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

const FITUR = [
  { ikon: Bug, teks: "Kenali hama dan penyakit cabai dari gejala yang terlihat" },
  { ikon: Sprout, teks: "Panduan budidaya dari persiapan lahan hingga panen" },
  { ikon: ClipboardList, teks: "Catat dan pantau perkembangan tanaman Anda" },
];

function HalamanMasuk() {
  const siap = useSiap();
  const sesi = useSesi();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [galat, setGalat] = useState("");

  useEffect(() => {
    if (siap && sesi) void navigate({ to: berandaPeran(sesi.peran) });
  }, [siap, sesi, navigate]);

  function prosesMasuk(e: string, s: string) {
    const hasil = masuk(e, s);
    if (!hasil) {
      setGalat("Email atau kata sandi salah. Gunakan salah satu akun demo di bawah.");
      return;
    }
    toast.success(`Selamat datang, ${hasil.nama}`);
    void navigate({ to: berandaPeran(hasil.peran) });
  }

  function kirim(ev: FormEvent) {
    ev.preventDefault();
    prosesMasuk(email, sandi);
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
      <section className="bg-gradient-primary relative flex flex-col justify-between gap-10 overflow-hidden px-6 py-10 text-primary-foreground sm:px-12 lg:py-14">
        <div className="flex items-center gap-3">
          <Logo className="size-11 rounded-xl ring-2 ring-primary-foreground/30" />
          <span className="text-xl font-extrabold tracking-tight">SiCabai</span>
        </div>
        <div className="max-w-xl">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
            Sistem Informasi Identifikasi Hama dan Penyakit serta Pengembangan Tanaman Cabai
          </h1>
          <p className="mt-4 text-base text-primary-foreground/85 sm:text-lg">
            Teman petani cabai untuk mengenali gangguan tanaman, mengetahui penanganan awal, dan
            merawat tanaman sampai panen.
          </p>
          <ul className="mt-8 space-y-3">
            {FITUR.map(({ ikon: Ikon, teks }) => (
              <li key={teks} className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-foreground/15">
                  <Ikon className="size-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium sm:text-base">{teks}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-primary-foreground/70">
          Aplikasi demo. Data tersimpan di browser perangkat ini.
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Masuk ke aplikasi</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pilih akun demo di bawah, atau ketik email dan kata sandinya.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {AKUN_DEMO.map((akun) => {
              const Ikon = akun.peran === "admin" ? ShieldCheck : Tractor;
              return (
                <button
                  key={akun.id}
                  type="button"
                  onClick={() => prosesMasuk(akun.email, akun.sandi)}
                  className="rounded-2xl border border-border bg-card p-4 text-left shadow-soft transition-colors hover:border-primary hover:bg-accent"
                >
                  <Ikon className="size-6 text-primary" aria-hidden="true" />
                  <span className="mt-2 block text-sm font-bold text-foreground">
                    Masuk sebagai {akun.peran === "admin" ? "Admin" : "Petani"}
                  </span>
                  <span className="mt-1 block break-all text-xs text-muted-foreground">
                    {akun.email}
                  </span>
                  <span className="block text-xs text-muted-foreground">Sandi: {akun.sandi}</span>
                </button>
              );
            })}
          </div>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            atau masuk manual
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={kirim} className="space-y-4">
            <Isian label="Email">
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="petani@cabai.id"
                className={kelasInput}
              />
            </Isian>
            <Isian label="Kata sandi">
              <input
                type="password"
                required
                autoComplete="current-password"
                value={sandi}
                onChange={(e) => setSandi(e.target.value)}
                placeholder="Kata sandi akun demo"
                className={kelasInput}
              />
            </Isian>
            {galat ? (
              <p role="alert" className="rounded-lg bg-chili/10 px-3 py-2 text-sm text-chili">
                {galat}
              </p>
            ) : null}
            <Tombol type="submit" className="w-full">
              Masuk
            </Tombol>
          </form>
        </div>
      </section>
    </main>
  );
}
