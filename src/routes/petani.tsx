import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { Home, LogOut, ScanSearch, Sprout } from "lucide-react";
import { useAkses } from "@/components/akses";
import { Logo, MemuatHalaman } from "@/components/kit";
import { keluar } from "@/lib/store";

export const Route = createFileRoute("/petani")({
  component: TataLetakPetani,
});

const MENU = [
  { to: "/petani", label: "Beranda", ikon: Home, persis: true },
  { to: "/petani/identifikasi", label: "Identifikasi", ikon: ScanSearch, persis: false },
  { to: "/petani/budidaya", label: "Budidaya", ikon: Sprout, persis: false },
] as const;

function TataLetakPetani() {
  const sesi = useAkses("petani");
  if (!sesi) return <MemuatHalaman />;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 md:grid-cols-[auto_minmax(0,1fr)_auto]">
          <Link to="/petani" className="flex min-w-0 items-center gap-2">
            <Logo />
            <span className="truncate text-lg font-extrabold tracking-tight text-foreground">SiCabai</span>
          </Link>

          <nav aria-label="Menu utama" className="hidden justify-center gap-1 md:flex">
            {MENU.map(({ to, label, ikon: Ikon, persis }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: persis, includeSearch: false }}
                className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent"
                activeProps={{ className: "bg-secondary !text-primary" }}
              >
                <Ikon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-40 truncate text-sm font-medium text-foreground sm:block">
              {sesi.nama}
            </span>
            <button
              type="button"
              onClick={keluar}
              className="flex items-center gap-2 rounded-lg border border-input px-3 py-2 text-sm font-semibold text-foreground hover:bg-accent"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>

      {/* Menu bawah untuk smartphone */}
      <nav
        aria-label="Menu bawah"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-border bg-card md:hidden"
      >
        {MENU.map(({ to, label, ikon: Ikon, persis }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: persis, includeSearch: false }}
            className="flex flex-col items-center gap-1 py-2.5 text-xs font-semibold text-muted-foreground"
            activeProps={{ className: "!text-primary" }}
          >
            <Ikon className="size-5" aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
