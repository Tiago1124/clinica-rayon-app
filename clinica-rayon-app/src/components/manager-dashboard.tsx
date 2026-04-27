"use client";

import { useState } from "react";
import { QuoteDetailsSheet } from "@/components/quote-details-sheet";
import { formatCurrency, formatPercent } from "@/lib/utils";
import type { QuoteRecord } from "@/lib/types";

export function ManagerDashboard({ quotes }: { quotes: QuoteRecord[] }) {
  const [selectedQuote, setSelectedQuote] = useState<QuoteRecord | null>(null);

  const totalQuoted = quotes.reduce((sum, quote) => sum + quote.total, 0);
  const avgTicket = quotes.length ? totalQuoted / quotes.length : 0;
  const converted = quotes.filter((quote) => quote.status === "aprobada").length;
  const conversionRate = quotes.length ? converted / quotes.length : 0;

  const advisorTotals = quotes.reduce<Record<string, { total: number; count: number }>>(
    (acc, quote) => {
      const current = acc[quote.advisor] ?? { total: 0, count: 0 };
      acc[quote.advisor] = {
        total: current.total + quote.total,
        count: current.count + 1,
      };
      return acc;
    },
    {},
  );

  const advisors = Object.entries(advisorTotals)
    .map(([advisor, stats]) => ({
      advisor,
      total: stats.total,
      count: stats.count,
    }))
    .sort((a, b) => b.total - a.total);

  if (quotes.length === 0) {
    return (
      <section className="panel rounded-[30px] p-8 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
          Cotizaciones
        </p>
        <h2 className="section-title mt-3 text-3xl font-bold">Aun no hay actividad</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[color:var(--muted)]">
          Cuando el equipo guarde cotizaciones reales, aqui apareceran el resumen y el
          acceso al historial.
        </p>
      </section>
    );
  }

  return (
    <>
      <section className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-3">
          <MetricCard label="Cotizaciones" value={String(quotes.length)} />
          <MetricCard label="Valor cotizado" value={formatCurrency(totalQuoted)} />
          <MetricCard label="Conversion" value={formatPercent(conversionRate)} />
        </div>

        <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="panel rounded-[30px] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Resumen
            </p>
            <h2 className="section-title mt-2 text-3xl font-bold">Vista gerencial</h2>

            <div className="mt-5 grid gap-3">
              <CompactStat label="Ticket promedio" value={formatCurrency(avgTicket)} />
              <CompactStat label="Aprobadas" value={String(converted)} />
              <CompactStat label="Asesores activos" value={String(advisors.length)} />
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                Rendimiento por asesor
              </p>
              <div className="mt-3 grid gap-3">
                {advisors.map((advisor) => (
                  <div
                    key={advisor.advisor}
                    className="rounded-[22px] border border-[color:var(--card-border)] bg-white/75 px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{advisor.advisor}</p>
                        <p className="text-sm text-[color:var(--muted)]">
                          {advisor.count} cotizaciones
                        </p>
                      </div>
                      <strong>{formatCurrency(advisor.total)}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel rounded-[30px] p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                  Historial
                </p>
                <h2 className="section-title mt-2 text-3xl font-bold">Cotizaciones hechas</h2>
              </div>
              <p className="text-sm text-[color:var(--muted)]">{quotes.length} registros</p>
            </div>

            <div className="mt-5 grid gap-3">
              {quotes.map((quote) => (
                <button
                  key={quote.id}
                  type="button"
                  onClick={() => setSelectedQuote(quote)}
                  className="rounded-[24px] border border-[color:var(--card-border)] bg-white/80 p-4 text-left transition hover:border-[color:var(--brand)] hover:bg-[color:var(--surface-strong)]"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold">
                        #{quote.quoteNumber ?? "--"} | {quote.clientName || "Cliente sin nombre"}
                      </p>
                      <p className="mt-1 text-sm text-[color:var(--muted)]">
                        {quote.vehicle} | {quote.plate} | {quote.advisor}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-[color:var(--surface-strong)] px-3 py-1 text-xs font-semibold uppercase text-[color:var(--brand-deep)]">
                        {quote.status}
                      </span>
                      <strong>{formatCurrency(quote.total)}</strong>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </section>

      {selectedQuote ? (
        <QuoteDetailsSheet
          quote={selectedQuote}
          generatedBy={selectedQuote.advisor}
          onClose={() => setSelectedQuote(null)}
        />
      ) : null}
    </>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-[24px] bg-white/85 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
        {label}
      </p>
      <p className="section-title mt-3 text-3xl font-bold">{value}</p>
    </article>
  );
}

function CompactStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[22px] bg-[color:var(--surface-strong)] px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
        {label}
      </p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
