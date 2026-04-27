"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AuthCard } from "@/components/auth-card";
import { ManagerDashboard } from "@/components/manager-dashboard";
import { QuoteForm } from "@/components/quote-form";
import { defaultQuote } from "@/lib/demo-data";
import type { QuoteRecord, UserProfile } from "@/lib/types";

export function HomeClient({
  initialProfile,
  initialQuotes,
}: {
  initialProfile: UserProfile | null;
  initialQuotes: QuoteRecord[];
}) {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(initialProfile);

  const latestQuote = useMemo(() => initialQuotes[0] ?? defaultQuote, [initialQuotes]);

  return (
    <AppShell>
      <section className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <AuthCard
          profile={profile}
          onSignedIn={() => router.refresh()}
          onSignedOut={() => {
            setProfile(null);
            router.refresh();
          }}
        />

        {!profile ? (
          <div className="panel rounded-[28px] p-8 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Acceso requerido
            </p>
            <h2 className="section-title mt-3 text-3xl font-bold">
              Inicia sesion para ver tus cotizaciones
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[color:var(--muted)]">
              Cuando entres con un usuario real de Supabase, la pantalla carga tu rol
              automaticamente desde la tabla `profiles` y aplica los permisos de la base.
            </p>
          </div>
        ) : profile.role === "gerente" ? (
          <ManagerDashboard quotes={initialQuotes} />
        ) : (
          <QuoteForm initialQuote={latestQuote} profile={profile} />
        )}
      </section>
    </AppShell>
  );
}
