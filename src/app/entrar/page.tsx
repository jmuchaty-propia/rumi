"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { readNext } from "@/lib/next-param";
import { inputCls } from "@/components/form-bits";

type Mode = "entrar" | "registro" | "olvido";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

const ERRORS: Record<string, string> = {
  "Invalid login credentials": "Correo o contraseña incorrectos.",
  "Email not confirmed": "Confirma tu correo: te enviamos un link al registrarte.",
  "User already registered": "Ya existe una cuenta con ese correo. Inicia sesión.",
};

export default function EntrarPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<Mode>("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("modo") === "registro") setMode("registro");
  }, []);

  useEffect(() => {
    if (!loading && user) router.replace(readNext());
  }, [loading, user, router]);

  const redirectTo = () =>
    `${window.location.origin}/entrar?next=${encodeURIComponent(readNext())}`;

  async function google() {
    setError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo() },
    });
    if (error) setError("No se pudo abrir Google. Intenta con tu correo.");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (mode === "registro" && !accepted) {
      setError("Debes aceptar los términos y la política de privacidad.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "entrar") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === "registro") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTo() },
        });
        if (error) throw error;
        if (!data.session) setNotice(`Te enviamos un correo a ${email}. Ábrelo para confirmar tu cuenta.`);
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/cuenta/clave`,
        });
        if (error) throw error;
        setNotice(`Si existe una cuenta con ${email}, te llegará un correo para crear una nueva contraseña.`);
      }
    } catch (err) {
      const msg = (err as Error).message || "";
      setError(ERRORS[msg] || (msg.includes("Password") ? "La contraseña debe tener al menos 6 caracteres." : "Algo salió mal. Intenta de nuevo."));
    } finally {
      setBusy(false);
    }
  }

  const titles: Record<Mode, string> = {
    entrar: "Inicia sesión",
    registro: "Crea tu cuenta",
    olvido: "Recuperar contraseña",
  };

  return (
    <div className="max-w-sm mx-auto px-4 py-10 space-y-6">
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-bold text-ink">{titles[mode]}</h1>
        <p className="text-sm text-muted">
          {mode === "olvido"
            ? "Te enviaremos un link para crear una nueva."
            : "Para postularte a habitaciones o publicar la tuya."}
        </p>
      </div>

      {mode !== "olvido" && (
        <>
          <button
            type="button"
            onClick={google}
            className="w-full flex items-center justify-center gap-2 py-3 border border-gray-200 bg-white rounded-lg text-sm font-medium text-ink hover:border-gray-300"
          >
            <GoogleIcon />
            Continuar con Google
          </button>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="flex-1 h-px bg-gray-200" />o con tu correo<span className="flex-1 h-px bg-gray-200" />
          </div>
        </>
      )}

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="text-sm font-medium text-ink">Correo</label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputCls}
            placeholder="tu@correo.com"
          />
        </div>
        {mode !== "olvido" && (
          <div>
            <label className="text-sm font-medium text-ink">Contraseña</label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "registro" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
              placeholder="Mínimo 6 caracteres"
            />
          </div>
        )}

        {mode === "registro" && (
          <label className="flex items-start gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 accent-primary"
            />
            <span>
              Tengo 18 años o más y acepto los{" "}
              <Link href="/terminos" className="text-primary underline" target="_blank">
                términos y condiciones
              </Link>{" "}
              y la{" "}
              <Link href="/privacidad" className="text-primary underline" target="_blank">
                política de privacidad
              </Link>
              .
            </span>
          </label>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}
        {notice && (
          <p className="text-sm text-ink bg-rumi-soft rounded-lg p-3 flex gap-2">
            <Mail size={16} className="text-primary shrink-0 mt-0.5" />
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full py-3 bg-primary hover:bg-primary-dark text-white font-medium rounded-lg disabled:opacity-60"
        >
          {busy ? "Un momento…" : mode === "entrar" ? "Entrar" : mode === "registro" ? "Crear cuenta" : "Enviar link"}
        </button>
      </form>

      <div className="text-center text-sm space-y-2">
        {mode === "entrar" && (
          <>
            <p>
              ¿No tienes cuenta?{" "}
              <button onClick={() => setMode("registro")} className="text-primary font-medium">
                Regístrate
              </button>
            </p>
            <button onClick={() => setMode("olvido")} className="text-muted text-xs">
              ¿Olvidaste tu contraseña?
            </button>
          </>
        )}
        {mode !== "entrar" && (
          <p>
            ¿Ya tienes cuenta?{" "}
            <button onClick={() => setMode("entrar")} className="text-primary font-medium">
              Inicia sesión
            </button>
          </p>
        )}
      </div>
      {mode === "entrar" && (
        <p className="text-[11px] text-center text-muted">
          Al continuar con Google aceptas los <Link href="/terminos" className="underline">términos</Link> y la{" "}
          <Link href="/privacidad" className="underline">privacidad</Link> de Rumi.
        </p>
      )}
    </div>
  );
}
