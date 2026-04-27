import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <section className="panel fine-grid overflow-hidden rounded-[28px]">
        <div className="border-b border-[color:var(--card-border)] px-5 py-5 sm:px-8 sm:py-6">
          <span className="inline-flex w-fit rounded-full bg-[color:var(--brand-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--brand-deep)]">
            Clinica del Rayon
          </span>
          <div className="mt-4">
            <h1 className="section-title text-3xl font-bold sm:text-4xl">
              Cotizaciones del taller
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[color:var(--muted)] sm:text-base">
              Registra danos, calcula servicios y entrega la cotizacion de forma clara.
            </p>
          </div>
        </div>

        <div className="px-4 py-4 sm:px-6 sm:py-6">{children}</div>
      </section>
    </main>
  );
}
