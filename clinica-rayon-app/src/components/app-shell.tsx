import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <section className="panel fine-grid overflow-hidden rounded-[28px]">
        <div className="border-b border-[color:var(--card-border)] px-5 py-5 sm:px-8 sm:py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <span className="inline-flex w-fit rounded-full bg-[color:var(--brand-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--brand-deep)]">
                Clinica del Rayon
              </span>
              <div>
                <h1 className="section-title text-3xl font-bold sm:text-4xl">
                  Cotizaciones digitales para taller y gerencia
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[color:var(--muted)] sm:text-base">
                  Flujo mobile-first para recibir vehiculos, documentar danos,
                  cotizar rapido y convertir esa operacion en metricas claras.
                </p>
              </div>
            </div>

            <div className="grid gap-3 rounded-[24px] bg-[color:var(--surface-strong)] p-4 sm:grid-cols-3">
              <StatChip label="Modo" value="Tablet primero" />
              <StatChip label="Roles" value="Asesor / Gerente" />
              <StatChip label="MVP" value="Listo para conectar BD" />
            </div>
          </div>
        </div>

        <div className="px-4 py-4 sm:px-6 sm:py-6">{children}</div>
      </section>
    </main>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/80 px-4 py-3">
      <p className="text-[11px] uppercase tracking-[0.22em] text-[color:var(--muted)]">
        {label}
      </p>
      <p className="mt-1 font-semibold text-[color:var(--foreground)]">{value}</p>
    </div>
  );
}
