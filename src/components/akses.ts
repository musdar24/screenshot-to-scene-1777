// Pembatas akses: admin dan petani hanya bisa membuka halaman miliknya.
import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useSesi, useSiap } from "@/lib/store";
import type { Peran, Sesi } from "@/data/types";

export const berandaPeran = (peran: Peran) => (peran === "admin" ? "/admin" : "/petani");

/** Mengembalikan pengguna bila perannya sesuai; selain itu mengalihkan ke halaman yang benar. */
export function useAkses(peran: Peran): Sesi | null {
  const siap = useSiap();
  const sesi = useSesi();
  const navigate = useNavigate();

  useEffect(() => {
    if (!siap) return;
    if (!sesi) void navigate({ to: "/" });
    else if (sesi.peran !== peran) void navigate({ to: berandaPeran(sesi.peran) });
  }, [siap, sesi, peran, navigate]);

  return siap && sesi?.peran === peran ? sesi : null;
}
