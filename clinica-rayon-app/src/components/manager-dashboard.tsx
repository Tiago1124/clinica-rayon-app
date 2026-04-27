import { formatCurrency, formatPercent } from "@/lib/utils";
import type { QuoteRecord } from "@/lib/types";

export function ManagerDashboard({ quotes }: { quotes: QuoteRecord[] }) {
  const totalQuoted = quotes.reduce((sum, quote) => sum + quote.total, 0);
  const avgTicket = quotes.length ? totalQuoted / quotes.length : 0;
  const converted = quotes.filter((quote) => quote.status === "aprobada").length;
  const conversionRate = quotes.length ? converted / quotes.length : 0;
  const pendingCount = quotes.filter((quote) => quote.status !== "aprobada").length;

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
      average: stats.total / stats.count,
    }))
    .sort((a, b) => b.total - a.total);

  const serviceCount = quotes.reduce<Record<string, number>>((acc, quote) => {
    quote.addons.forEach((item) => {
      acc[item.label] = (acc[item.label] ?? 0) + 1;
    });
    return acc;
  }, {});

  const topServices = Object.entries(serviceCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <section className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Cotizaciones activas" value={String(quotes.length)} detail={`${pendingCount} por cerrar`} accent="warm" />
        <MetricCard label="Valor cotizado" value={formatCurrency(totalQuoted)} detail="Total del periodo visible" accent="dark" />
        <MetricCard label="Ticket promedio" value={formatCurrency(avgTicket)} detail="Promedio por vehiculo" accent="default" />
        <MetricCard label="Conversion" value={formatPercent(conversionRate)} detail={`${converted} aprobadas`} accent="green" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.95fr]">
        <div className="panel rounded-[30px] p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                Productividad comercial
              </p>
              <h2 className="section-title mt-2 text-3xl font-bold">Rendimiento por asesor</h2>
            </div>
            <p className="text-sm text-[color:var(--muted)]">
              Lectura rapida para seguimiento diario.
            </p>
          </div>

          <div className="mt-6 grid gap-4">
            {advisors.length === 0 ? (
              <EmptyCard text="Aun no hay cotizaciones para mostrar en el dashboard." />
            ) : (
              advisors.map((advisor, index) => (
                <div
                  key={advisor.advisor}
                  className="rounded-[26px] border border-[color:var(--card-border)] bg-white/80 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--surface-strong)] font-semibold text-[color:var(--brand-deep)]">
                        0{index + 1}
                      </span>
                      <div>
                        <p className="font-semibold">{advisor.advisor}</p>
                        <p className="text-sm text-[color:var(--muted)]">
                          {advisor.count} cotizaciones · promedio {formatCurrency(advisor.average)}
                        </p>
                      </div>
                    </div>
                    <strong className="text-lg">{formatCurrency(advisor.total)}</strong>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="grid gap-4">
          <div className="panel rounded-[30px] bg-[color:var(--foreground)] p-5 text-white sm:p-6">
            <p className="text-xs uppercase tracking-[0.22em] text-white/60">Pulso gerencial</p>
            <h2 className="section-title mt-2 text-3xl font-bold">Estado del taller</h2>

            <div className="mt-5 grid gap-3">
              <PulseRow label="Por aprobar" value={String(quotes.filter((quote) => quote.status === "pendiente").length)} />
              <PulseRow label="En seguimiento" value={String(quotes.filter((quote) => quote.status === "en seguimiento").length)} />
              <PulseRow label="Aprobadas" value={String(converted)} />
            </div>
          </div>

          <div className="panel rounded-[30px] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Servicios mas cotizados
            </p>
            <h2 className="section-title mt-2 text-2xl font-bold">Top de adicionales</h2>

            <div className="mt-5 grid gap-3">
              {topServices.length === 0 ? (
                <EmptyCard text="Todavia no hay adicionales registrados para sacar tendencia." />
              ) : (
                topServices.map(([label, count]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-2xl bg-white/80 px-4 py-3"
                  >
                    <span className="font-medium">{label}</span>
                    <span className="text-sm text-[color:var(--muted)]">{count} veces</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="panel rounded-[30px] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Ultimas cotizaciones
            </p>
            <h2 className="section-title mt-2 text-2xl font-bold">Actividad reciente</h2>

            <div className="mt-5 grid gap-3">
              {quotes.slice(0, 4).map((quote) => (
                <div
                  key={quote.id}
                  className="rounded-[24px] border border-[color:var(--card-border)] bg-white/80 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        #{quote.quoteNumber ?? "--"} · {quote.clientName || "Cliente sin nombre"}
                      </p>
                      <p className="mt-1 text-sm text-[color:var(--muted)]">
                        {quote.vehicle} · {quote.plate} · {quote.advisor}
                      </p>
                    </div>
                    <span className="rounded-full bg-[color:var(--surface-strong)] px-3 py-1 text-xs font-semibold uppercase text-[color:var(--brand-deep)]">
                      {quote.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricCard({
  label,
  value,
  detail,
  accent,
}: {
  label: string;
  value: string;
  detail: string;
  accent: "default" | "warm" | "dark" | "green";
}) {
  const accents = {
    default: "bg-white/85 text-[color:var(--foreground)]",
    warm: "bg-[color:var(--surface-strong)] text-[color:var(--brand-deep)]",
    dark: "bg-[color:var(--foreground)] text-white",
    green: "bg-[#e4f5e9] text-[color:var(--success)]",
  };

  return (
    <article className={`rounded-[26px] p-5 ${accents[accent]}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] opacity-70">{label}</p>
      <p className="section-title mt-3 text-3xl font-bold">{value}</p>
      <p className="mt-2 text-sm opacity-80">{detail}</p>
    </article>
  );
}

function PulseRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <span className="text-sm text-white/75">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function EmptyCard({ text }: { text: string }) {
  return (
    <div className="rounded-[24px] bg-[color:var(--surface-strong)] px-4 py-4 text-sm text-[color:var(--muted)]">
      {text}
    </div>
  );
}
