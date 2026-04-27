"use client";

import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AuthCard } from "@/components/auth-card";
import { ManagerDashboard } from "@/components/manager-dashboard";
import { QuoteForm } from "@/components/quote-form";
import type { QuoteRecord, UserProfile } from "@/lib/types";

export function HomeClient({
  initialProfile,
  initialQuotes,
}: {
  initialProfile: UserProfile | null;
  initialQuotes: QuoteRecord[];
}) {
  const router = useRouter();
  const profile = initialProfile;

  return (
    <AppShell>
      <section className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
        <div className="order-2 lg:order-1">
          <AuthCard
            profile={profile}
            onSignedIn={() => router.refresh()}
            onSignedOut={() => router.refresh()}
          />
        </div>

        <div className="order-1 lg:order-2 min-w-0">
          {!profile ? (
            <div className="panel rounded-[30px] p-8 sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                Acceso requerido
              </p>
              <h2 className="section-title mt-3 text-3xl font-bold">
                Inicia sesion para continuar
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[color:var(--muted)]">
                El sistema toma tu rol desde la tabla `profiles` y te muestra el modulo
                correspondiente.
              </p>
            </div>
          ) : profile.role === "gerente" ? (
            <ManagerDashboard quotes={initialQuotes} />
          ) : (
            <QuoteForm key={profile.id} profile={profile} recentQuotes={initialQuotes} />
          )}
        </div>
      </section>
    </AppShell>
  );
}
