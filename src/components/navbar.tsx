"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, User, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { amIAdmin, getMyPendingTotal } from "@/lib/queries";
import { SafeImg } from "./ui";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <svg width="28" height="28" viewBox="0 0 72 72" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="64" height="64" rx="16" fill="#7C3AED" />
        <rect x="18" y="20" width="16" height="32" rx="4" fill="#FCFBFF" />
        <rect x="38" y="20" width="16" height="20" rx="4" fill="#DDD6FE" />
        <circle cx="30" cy="40" r="2.5" fill="#7C3AED" />
      </svg>
      <span className="text-xl font-extrabold text-ink tracking-tight">rumi</span>
    </Link>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, profile, loading } = useAuth();
  const close = () => setOpen(false);
  const pathname = usePathname();
  const [pending, setPending] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);

  // Aviso de postulaciones nuevas: se recalcula al cambiar de página
  useEffect(() => {
    if (!user) {
      setPending(0);
      return;
    }
    let active = true;
    getMyPendingTotal(user.id)
      .then((n) => {
        if (active) setPending(n);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, pathname]);

  // Enlace al panel solo para el equipo de Rumi
  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    amIAdmin()
      .then(setIsAdmin)
      .catch(() => setIsAdmin(false));
  }, [user]);

  const adminLink = isAdmin ? (
    <Link href="/admin" onClick={close} className="text-sm text-ink/70 hover:text-ink">
      Panel
    </Link>
  ) : null;

  const account = user ? (
    <Link href="/cuenta" onClick={close} className="flex items-center gap-2 text-sm text-ink/80 hover:text-ink">
      <span className="relative shrink-0">
        {profile?.avatar_url ? (
          <SafeImg src={profile.avatar_url} alt="" fallbackIcon={false} className="w-8 h-8 rounded-full object-cover" />
        ) : (
          <span className="w-8 h-8 rounded-full bg-rumi-soft flex items-center justify-center text-primary">
            <User size={16} />
          </span>
        )}
        {pending > 0 && (
          <span
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[11px] font-bold leading-[18px] text-center"
            aria-label={pending === 1 ? "1 postulación nueva" : `${pending} postulaciones nuevas`}
          >
            {pending > 9 ? "9+" : pending}
          </span>
        )}
      </span>
      <span className="sm:hidden lg:inline">{profile?.name || "Mi cuenta"}</span>
      {pending > 0 && (
        <span className="sm:hidden text-xs font-medium text-red-600">
          {pending === 1 ? "1 postulación nueva" : `${pending} postulaciones nuevas`}
        </span>
      )}
    </Link>
  ) : (
    <Link href="/entrar" onClick={close} className="text-sm font-medium text-ink/80 hover:text-ink">
      Iniciar sesión
    </Link>
  );

  return (
    <nav className="sticky top-0 z-50 bg-surface/95 backdrop-blur border-b border-gray-100">
      <div className="max-w-wide mx-auto px-4 h-14 flex items-center justify-between">
        <Logo />

        <div className="hidden sm:flex items-center gap-6">
          <Link href="/habitaciones" className="text-sm text-ink/70 hover:text-ink">
            Buscar
          </Link>
          {adminLink}
          {!loading && account}
          <Link
            href="/publicar"
            className="text-sm font-medium text-white bg-primary hover:bg-primary-dark px-4 py-2 rounded-lg transition-colors"
          >
            Publicar gratis
          </Link>
        </div>

        <button onClick={() => setOpen(!open)} className="sm:hidden p-2 text-ink/70 relative" aria-label="Menú">
          {open ? <X size={20} /> : <Menu size={20} />}
          {!open && pending > 0 && <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-red-500" />}
        </button>
      </div>

      {open && (
        <div className="sm:hidden border-t border-gray-100 bg-surface px-4 py-3 space-y-3">
          <Link href="/habitaciones" className="block py-1 text-sm text-ink/80" onClick={close}>
            Buscar habitación
          </Link>
          <Link href="/publicar" className="block py-1 text-sm font-medium text-primary" onClick={close}>
            Publicar gratis
          </Link>
          {isAdmin && <div className="py-1">{adminLink}</div>}
          <div className="pt-2 border-t border-gray-100">{!loading && account}</div>
        </div>
      )}
    </nav>
  );
}
