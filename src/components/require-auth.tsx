"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { loginHref, useAuth } from "@/lib/auth";

/** Muestra el contenido solo con sesión; si no, manda a /entrar y vuelve aquí */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (!loading && !user) router.replace(loginHref(path + window.location.search));
  }, [loading, user, router, path]);
  if (loading || !user) return <p className="text-center text-sm text-muted py-20">Cargando…</p>;
  return <>{children}</>;
}
