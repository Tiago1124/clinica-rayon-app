"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { QuoteRole, UserProfile } from "@/lib/types";

type AuthCardProps = {
  profile: UserProfile | null;
  onSignedIn: () => void;
  onSignedOut: () => void;
};

const roleCopy: Record<QuoteRole, { title: string; summary: string }> = {
  asesor: {
    title: "Asesor de servicio",
    summary:
      "Cotiza desde recepcion, agrega piezas, fotos, observaciones y entrega un valor claro al cliente.",
  },
  gerente: {
    title: "Gerente",
    summary:
      "Visualiza productividad, ticket promedio, conversion, top servicios y rendimiento por asesor.",
  },
};

export function AuthCard({ profile, onSignedIn, onSignedOut }: AuthCardProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const activeCopy = profile ? roleCopy[profile.role] : roleCopy.asesor;

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);

    const supabase = createSupabaseBrowserClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    onSignedIn();
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    onSignedOut();
  };

  return (
    <aside className="panel rounded-[28px] p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--muted)]">
            Acceso
          </p>
          <h2 className="section-title mt-2 text-2xl font-bold">Ingreso al sistema</h2>
        </div>
        <span className="rounded-full bg-[color:var(--surface-strong)] px-3 py-1 text-xs font-semibold text-[color:var(--brand-deep)]">
          {profile ? `Rol: ${profile.role}` : "Sin sesion"}
        </span>
      </div>

      <div className="mt-6 grid gap-3">
        {(["asesor", "gerente"] as QuoteRole[]).map((role) => {
          const active = profile?.role === role;
          const copy = roleCopy[role];

          return (
            <div
              key={role}
              className={`rounded-[22px] border p-4 text-left transition ${
                active
                  ? "border-[color:var(--brand)] bg-[color:var(--surface-strong)]"
                  : "border-[color:var(--card-border)] bg-white/70"
              }`}
            >
              <p className="font-semibold">{copy.title}</p>
              <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">
                {copy.summary}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-[24px] bg-[color:var(--foreground)] p-5 text-[color:var(--surface)]">
        <p className="text-xs uppercase tracking-[0.22em] text-white/60">
          {profile ? "Sesion activa" : "Supabase Auth"}
        </p>
        {profile ? (
          <>
            <p className="mt-2 font-semibold">{profile.fullName}</p>
            <p className="mt-1 text-sm text-white/70">
              {profile.email ?? "Sin correo"} · {profile.branchName}
            </p>
            <p className="mt-3 text-sm leading-6 text-white/80">
              {activeCopy.summary}
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-4 w-full rounded-2xl bg-[color:var(--brand)] px-4 py-3 font-semibold text-white transition hover:bg-[color:var(--brand-deep)]"
            >
              Cerrar sesion
            </button>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-white/80">
              Ingresa con el correo y la clave del usuario que creaste en Supabase Auth.
            </p>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-2">
                <span className="text-xs uppercase tracking-[0.18em] text-white/60">
                  Correo
                </span>
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/40"
                  placeholder="asesor@clinica.com"
                />
              </label>
              <label className="grid gap-2">
                <span className="text-xs uppercase tracking-[0.18em] text-white/60">
                  Contrasena
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/40"
                  placeholder="••••••••"
                />
              </label>
            </div>
            {error ? <p className="mt-3 text-sm text-[#ffb3b3]">{error}</p> : null}
            <button
              type="button"
              onClick={handleSignIn}
              disabled={loading}
              className="mt-4 w-full rounded-2xl bg-[color:var(--brand)] px-4 py-3 font-semibold text-white transition hover:bg-[color:var(--brand-deep)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Ingresando..." : "Iniciar sesion"}
            </button>
          </>
        )}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <MiniNote
          label="Asesor"
          text="Nueva cotizacion, historial propio, fotos, observaciones, PDF y seguimiento."
        />
        <MiniNote
          label="Gerente"
          text="Dashboard consolidado, cotizaciones por sede, top asesores y embudo comercial."
        />
      </div>
    </aside>
  );
}

function MiniNote({ label, text }: { label: string; text: string }) {
  return (
    <div className="rounded-2xl border border-[color:var(--card-border)] bg-white/65 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
        {label}
      </p>
      <p className="mt-2 text-sm leading-6 text-[color:var(--foreground)]">{text}</p>
    </div>
  );
}
