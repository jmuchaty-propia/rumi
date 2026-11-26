"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { inputCls } from "@/components/form-bits";

export default function NuevaClavePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setError("No se pudo cambiar. Pide un link nuevo e intenta otra vez.");
    else router.replace("/cuenta");
  }

  if (loading) return <p className="text-center text-sm text-muted py-20">Cargando…</p>;
  if (!user)
    return (
      <p className="text-center text-sm text-ink/60 py-20 px-4">
        El link venció o ya se usó. Pide uno nuevo desde “¿Olvidaste tu contraseña?”.
      </p>
    );

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto px-4 py-10 space-y-4">
      <h1 className="text-2xl font-bold text-ink">Nueva contraseña</h1>
      <input
        type="password"
        required
        minLength={6}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className={inputCls}
        placeholder="Mínimo 6 caracteres"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="w-full py-3 bg-primary text-white font-medium rounded-lg disabled:opacity-60">
        {busy ? "Guardando…" : "Guardar"}
      </button>
    </form>
  );
}
