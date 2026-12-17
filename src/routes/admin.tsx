import { useState } from "react";
import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Database, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useAkses } from "@/components/akses";
import { Logo, MemuatHalaman } from "@/components/kit";
import { keluar } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  component: TataLetakAdmin,
});

const MENU = [
  { to: "/admin", label: "Dasbor", ikon: LayoutDashboard, persis: true },
  { to: "/admin/data", label: "Kelola Data", ikon: Database, persis: false },
  { to: "/admin/laporan", label: "Kelola Laporan", ikon: ClipboardList, persis: false },
] as const;

function TataLetakAdmin() {
  const sesi = useAkses("admin");
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  if (!sesi) return <MemuatHalaman />;

  return (
    <div className="min-h-screen bg-background lg:pl-64">
      {/* Bilah atas untuk layar kecil */}
      <header className="sticky top-0 z-30 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-card px-4 py-3 lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <Logo />
          <span className="truncate font-extrabold text-foreground">SiCabai Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setMenuTerbuka(true)}
          aria-label="Buka menu"
          className="grid size-10 place-items-center rounded-lg text-foreground hover:bg-accent"
        >
          <Menu className="size-6" />
        </button>
      </header>

      {menuTerbuka ? (
        <div
          className="fixed inset-0 z-40 bg-foreground/50 lg:hidden"
          onClick={() => setMenuTerbuka(false)}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform lg:translate-x-0",
          menuTerbuka ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-5 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <Logo className="size-10" />
            <div className="min-w-0">
              <p className="truncate text-lg font-extrabold leading-tight">SiCabai</p>
              <p className="truncate text-xs text-sidebar-foreground/70">Panel Admin</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMenuTerbuka(false)}
            aria-label="Tutup menu"
            className="grid size-9 place-items-center rounded-lg hover:bg-sidebar-accent lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav aria-label="Menu admin" className="flex-1 space-y-1 px-3">
          {MENU.map(({ to, label, ikon: Ikon, persis }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: persis, includeSearch: false }}
              onClick={() => setMenuTerbuka(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{
                className: "bg-sidebar-primary !text-sidebar-primary-foreground hover:!bg-sidebar-primary",
              }}
            >
              <Ikon className="size-5 shrink-0" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <p className="truncate text-sm font-semibold">{sesi.nama}</p>
          <p className="truncate text-xs text-sidebar-foreground/70">{sesi.lokasi}</p>
          <button
            type="button"
            onClick={keluar}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-sidebar-border px-3 py-2 text-sm font-semibold hover:bg-sidebar-accent"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
