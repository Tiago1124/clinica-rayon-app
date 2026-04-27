"use client";

import { generateQuotePdf } from "@/lib/quote-pdf";
import { formatCurrency } from "@/lib/utils";
import type { QuoteRecord } from "@/lib/types";

export function QuoteDetailsSheet({
  quote,
  generatedBy,
  onClose,
}: {
  quote: QuoteRecord;
  generatedBy: string;
  onClose: () => void;
}) {
  const activeAddons = quote.addons.filter(
    (addon) => addon.price > 0 || addon.note.trim() !== "",
  );
  const selectedItems = quote.items.filter((item) => item.selected || item.total > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/35 p-0 sm:items-center sm:justify-center sm:p-6">
      <div className="max-h-[92vh] w-full overflow-auto rounded-t-[30px] bg-[color:var(--surface)] p-5 shadow-2xl sm:max-w-3xl sm:rounded-[30px] sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Cotizacion guardada
            </p>
            <h3 className="section-title mt-2 text-3xl font-bold">
              #{quote.quoteNumber ?? "--"} · {quote.clientName || "Cliente sin nombre"}
            </h3>
            <p className="mt-2 text-sm text-[color:var(--muted)]">
              {quote.vehicle} | {quote.plate} | {quote.advisor}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[color:var(--card-border)] px-4 py-2 text-sm font-semibold"
          >
            Cerrar
          </button>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => generateQuotePdf(quote, generatedBy)}
            className="rounded-2xl bg-[color:var(--foreground)] px-4 py-3 text-sm font-semibold text-white"
          >
            Descargar PDF
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <InfoCard title="Cliente">
            <InfoLine label="Nombre" value={quote.clientName} />
            <InfoLine label="Documento" value={quote.document} />
            <InfoLine label="Celular" value={quote.phone} />
            <InfoLine label="Correo" value={quote.email || "-"} />
          </InfoCard>
          <InfoCard title="Vehiculo">
            <InfoLine label="Vehiculo" value={quote.vehicle} />
            <InfoLine label="Placa" value={quote.plate} />
            <InfoLine label="Color" value={quote.color} />
            <InfoLine label="Entrega" value={`${quote.promisedDays} dias`} />
          </InfoCard>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InfoCard title="Lamina y pintura">
            <div className="grid gap-3">
              {selectedItems.length === 0 ? (
                <p className="text-sm text-[color:var(--muted)]">Sin piezas registradas.</p>
              ) : (
                selectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[color:var(--card-border)] bg-white/70 px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="text-sm text-[color:var(--muted)]">
                          {item.side} | {item.process}
                        </p>
                      </div>
                      <strong>{formatCurrency(item.total)}</strong>
                    </div>
                  </div>
                ))
              )}
            </div>
          </InfoCard>

          <InfoCard title="Autodetailing">
            <div className="grid gap-3">
              {activeAddons.length === 0 ? (
                <p className="text-sm text-[color:var(--muted)]">Sin servicios adicionales.</p>
              ) : (
                activeAddons.map((addon) => (
                  <div
                    key={addon.id ?? addon.label}
                    className="rounded-2xl border border-[color:var(--card-border)] bg-white/70 px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium">{addon.label}</p>
                      <strong>{formatCurrency(addon.price)}</strong>
                    </div>
                    <p className="mt-2 text-sm text-[color:var(--muted)]">{addon.note || "-"}</p>
                  </div>
                ))
              )}
            </div>
          </InfoCard>
        </div>

        <div className="mt-4 rounded-[24px] border border-[color:var(--card-border)] bg-white/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
            Observaciones
          </p>
          <p className="mt-3 text-sm leading-7 text-[color:var(--foreground)]">
            {quote.observations?.trim() || "Sin observaciones."}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-[24px] bg-[color:var(--foreground)] px-5 py-4 text-white">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-white/60">Total cotizado</p>
            <p className="section-title mt-1 text-3xl font-bold">{formatCurrency(quote.total)}</p>
          </div>
          <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold uppercase">
            {quote.status}
          </span>
        </div>
      </div>
    </div>
  );
}

function InfoCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[24px] border border-[color:var(--card-border)] bg-[color:var(--surface-strong)] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
        {title}
      </p>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[color:var(--card-border)] py-2 last:border-b-0">
      <span className="text-sm text-[color:var(--muted)]">{label}</span>
      <span className="text-sm font-medium text-right">{value || "-"}</span>
    </div>
  );
}
