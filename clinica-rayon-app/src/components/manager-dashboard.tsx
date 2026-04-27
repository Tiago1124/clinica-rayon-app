import { formatCurrency, formatPercent } from "@/lib/utils";
import type { QuoteRecord } from "@/lib/types";

export function ManagerDashboard({ quotes }: { quotes: QuoteRecord[] }) {
  const totalQuoted = quotes.reduce((sum, quote) => sum + quote.total, 0);
  const avgTicket = totalQuoted / quotes.length;
  const converted = quotes.filter((quote) => quote.status === "aprobada").length;
  const conversionRate = converted / quotes.length;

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
        <MetricCard label="Cotizaciones del mes" value={String(quotes.length)} detail="12% arriba vs. mes anterior" />
        <MetricCard label="Valor cotizado" value={formatCurrency(totalQuoted)} detail="Incluye lamina, pintura y detailing" />
        <MetricCard label="Ticket promedio" value={formatCurrency(avgTicket)} detail="Promedio por vehiculo recibido" />
        <MetricCard label="Conversion" value={formatPercent(conversionRate)} detail={`${converted} aprobadas de ${quotes.length}`} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="panel rounded-[28px] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                Desempeno comercial
              </p>
              <h2 className="section-title mt-2 text-2xl font-bold">
                Resumen por asesor
              </h2>
            </div>
            <span className="rounded-full bg-[color:var(--surface-strong)] px-3 py-1 text-xs font-semibold text-[color:var(--brand-deep)]">
              Tiempo real
            </span>
          </div>

          <div className="mt-6 grid gap-4">
            {quotes.map((quote) => (
              <div
                key={quote.id}
                className="rounded-[24px] border border-[color:var(--card-border)] bg-white/75 p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">
                      {quote.clientName} · {quote.plate}
                    </p>
                    <p className="text-sm text-[color:var(--muted)]">
                      {quote.advisor} · {quote.vehicle} · entrega en {quote.promisedDays} dias
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-[color:var(--surface-strong)] px-3 py-1 text-xs font-semibold uppercase text-[color:var(--brand-deep)]">
                      {quote.status}
                    </span>
                    <strong className="text-lg">{formatCurrency(quote.total)}</strong>
                  </div>
                </div>

                <div className="mt-4 h-3 overflow-hidden rounded-full bg-[color:var(--surface-strong)]">
                  <div
                    className="h-full rounded-full bg-[color:var(--brand)]"
                    style={{ width: `${quote.progress}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-[color:var(--muted)]">
                  <span>Seguimiento del proceso</span>
                  <span>{quote.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          <div className="panel rounded-[28px] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Servicios mas cotizados
            </p>
            <h2 className="section-title mt-2 text-2xl font-bold">Top del mes</h2>

            <div className="mt-5 grid gap-3">
              {topServices.map(([label, count], index) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-2xl bg-white/75 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[color:var(--surface-strong)] text-sm font-semibold text-[color:var(--brand-deep)]">
                      0{index + 1}
                    </span>
                    <span className="font-medium">{label}</span>
                  </div>
                  <span className="text-sm text-[color:var(--muted)]">{count} cotizaciones</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel rounded-[28px] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Alertas
            </p>
            <h2 className="section-title mt-2 text-2xl font-bold">Lecturas rapidas</h2>
            <div className="mt-5 grid gap-3">
              <AlertCard
                title="Seguimiento pendiente"
                body="2 cotizaciones superan 48 horas sin cierre comercial. Conviene llamar hoy."
              />
              <AlertCard
                title="Mayor demanda"
                body="Puerta delantera y bomper delantero lideran reparaciones de esta semana."
              />
              <AlertCard
                title="Oportunidad"
                body="El paquete de detailing aparece en 60% de las cotizaciones aprobadas."
              />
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
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <article className="panel rounded-[24px] p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
        {label}
      </p>
      <p className="section-title mt-3 text-3xl font-bold">{value}</p>
      <p className="mt-2 text-sm text-[color:var(--muted)]">{detail}</p>
    </article>
  );
}

function AlertCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-[color:var(--card-border)] bg-white/75 p-4">
      <p className="font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">{body}</p>
    </div>
  );
}
