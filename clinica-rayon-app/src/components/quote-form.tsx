"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import type { QuoteRecord, QuoteSectionItem, UserProfile } from "@/lib/types";

export function QuoteForm({
  initialQuote,
  profile,
}: {
  initialQuote: QuoteRecord;
  profile: UserProfile;
}) {
  const router = useRouter();
  const [quote, setQuote] = useState(initialQuote);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  const updateItem = (
    itemId: string,
    field: keyof QuoteSectionItem,
    value: string | number | boolean,
  ) => {
    const updatedItems = quote.items.map((item) =>
      item.id === itemId ? { ...item, [field]: value } : item,
    );

    const total = updatedItems.reduce((sum, item) => sum + item.total, 0) +
      quote.addons.reduce((sum, addon) => sum + addon.price, 0);

    setQuote({ ...quote, items: updatedItems, total });
  };

  const saveQuote = async () => {
    setSaveState("saving");
    setMessage(null);

    const response = await fetch("/api/quotes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(quote),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      setSaveState("error");
      setMessage(data?.error ?? "No se pudo guardar la cotizacion.");
      return;
    }

    const data = (await response.json()) as { quoteNumber: number };
    setSaveState("saved");
    setMessage(`Cotizacion guardada con consecutivo #${data.quoteNumber}.`);
    router.refresh();
  };

  return (
    <section className="grid gap-4">
      <div className="panel rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Nueva cotizacion
            </p>
            <h2 className="section-title mt-2 text-2xl font-bold">
              Recepcion tactil para asesores
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[color:var(--muted)]">
              Disenada para tablet: campos amplios, accesos rapidos y resumen
              inmediato para que la conversacion con el cliente sea mas agil.
            </p>
          </div>

          <div className="rounded-[24px] bg-[color:var(--foreground)] p-4 text-white">
            <p className="text-xs uppercase tracking-[0.22em] text-white/60">
              Valor actual
            </p>
            <p className="section-title mt-2 text-3xl font-bold">
              {formatCurrency(quote.total)}
            </p>
            <p className="mt-2 text-sm text-white/70">
              Entrega estimada: {quote.promisedDays} dias
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <EditableCard
            title="Cliente"
            fields={[
              {
                label: "Nombre",
                value: quote.clientName,
                onChange: (value) => setQuote({ ...quote, clientName: value }),
              },
              {
                label: "Documento",
                value: quote.document,
                onChange: (value) => setQuote({ ...quote, document: value }),
              },
              {
                label: "Celular",
                value: quote.phone,
                onChange: (value) => setQuote({ ...quote, phone: value }),
              },
            ]}
          />
          <EditableCard
            title="Vehiculo"
            fields={[
              {
                label: "Vehiculo",
                value: quote.vehicle,
                onChange: (value) => setQuote({ ...quote, vehicle: value }),
              },
              {
                label: "Placa",
                value: quote.plate,
                onChange: (value) => setQuote({ ...quote, plate: value.toUpperCase() }),
              },
              {
                label: "Color",
                value: quote.color,
                onChange: (value) => setQuote({ ...quote, color: value }),
              },
            ]}
          />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.95fr]">
        <div className="panel rounded-[28px] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                Lamina y pintura
              </p>
              <h3 className="section-title mt-2 text-2xl font-bold">
                Piezas afectadas
              </h3>
            </div>
            <span className="rounded-full bg-[color:var(--surface-strong)] px-3 py-1 text-xs font-semibold text-[color:var(--brand-deep)]">
              {quote.items.filter((item) => item.selected).length} piezas activas
            </span>
          </div>

          <div className="mt-5 grid gap-3">
            {quote.items.map((item) => (
              <article
                key={item.id}
                className={`rounded-[24px] border p-4 transition ${
                  item.selected
                    ? "border-[color:var(--brand)] bg-[color:var(--surface-strong)]"
                    : "border-[color:var(--card-border)] bg-white/70"
                }`}
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <input
                        checked={item.selected}
                        onChange={(event) =>
                          updateItem(item.id, "selected", event.target.checked)
                        }
                        type="checkbox"
                        className="h-5 w-5 rounded border-[color:var(--brand)] accent-[color:var(--brand)]"
                      />
                      <p className="font-semibold">{item.label}</p>
                    </div>
                    <p className="mt-2 text-sm text-[color:var(--muted)]">
                      {item.side} · {item.process}
                    </p>
                  </div>
                  <strong className="text-lg">{formatCurrency(item.total)}</strong>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <Field
                    label="Lamina"
                    value={String(item.sheetMetal)}
                    onChange={(value) =>
                      updateItem(item.id, "sheetMetal", Number(value) || 0)
                    }
                  />
                  <Field
                    label="Pintura"
                    value={String(item.paint)}
                    onChange={(value) =>
                      updateItem(item.id, "paint", Number(value) || 0)
                    }
                  />
                  <Field
                    label="Total pieza"
                    value={String(item.total)}
                    onChange={(value) =>
                      updateItem(item.id, "total", Number(value) || 0)
                    }
                  />
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          <div className="panel rounded-[28px] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Visual del vehiculo
            </p>
            <h3 className="section-title mt-2 text-2xl font-bold">
              Zonas marcadas
            </h3>

            <div className="mt-5 rounded-[28px] bg-[color:var(--surface-strong)] p-5">
              <div className="grid grid-cols-3 gap-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--muted)]">
                <span>Izquierda</span>
                <span>Techo</span>
                <span>Derecha</span>
              </div>
              <div className="mt-4 grid grid-cols-[1fr_1.2fr_1fr] items-center gap-3">
                <VehicleSide />
                <VehicleBody />
                <VehicleSide right />
              </div>
              <p className="mt-4 text-sm leading-6 text-[color:var(--muted)]">
                En la siguiente iteracion podemos convertir este bloque en un mapa
                tactil donde el asesor toca la pieza y se activa automaticamente.
              </p>
            </div>
          </div>

          <div className="panel rounded-[28px] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Extras y cierre
            </p>
            <h3 className="section-title mt-2 text-2xl font-bold">Resumen comercial</h3>

            <div className="mt-5 grid gap-3">
              {quote.addons.map((addon) => (
                <div
                  key={addon.label}
                  className="flex items-center justify-between rounded-2xl bg-white/75 px-4 py-3"
                >
                  <div>
                    <p className="font-medium">{addon.label}</p>
                    <p className="text-sm text-[color:var(--muted)]">{addon.note}</p>
                  </div>
                  <strong>{formatCurrency(addon.price)}</strong>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-[24px] bg-[color:var(--foreground)] p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/70">Total cotizado</span>
                <strong className="section-title text-3xl font-bold">
                  {formatCurrency(quote.total)}
                </strong>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <SummaryLine label="Asesor" value={profile.fullName} />
                <SummaryLine label="Entrega" value={`${quote.promisedDays} dias`} />
                <SummaryLine label="Estado" value={quote.status} />
                <SummaryLine label="Sede" value={profile.branchName} />
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={saveQuote}
                disabled={saveState === "saving"}
                className="flex-1 rounded-2xl bg-[color:var(--brand)] px-4 py-3 font-semibold text-white transition hover:bg-[color:var(--brand-deep)]"
              >
                {saveState === "saving" ? "Guardando..." : "Guardar cotizacion"}
              </button>
              <button
                type="button"
                className="flex-1 rounded-2xl border border-[color:var(--card-border)] bg-white/75 px-4 py-3 font-semibold"
              >
                Generar PDF / WhatsApp
              </button>
            </div>
            {message ? (
              <p
                className={`mt-3 text-sm ${
                  saveState === "error"
                    ? "text-[color:var(--danger)]"
                    : "text-[color:var(--success)]"
                }`}
              >
                {message}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function EditableCard({
  title,
  fields,
}: {
  title: string;
  fields: Array<{
    label: string;
    value: string;
    onChange: (value: string) => void;
  }>;
}) {
  return (
    <div className="rounded-[24px] border border-[color:var(--card-border)] bg-white/75 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
        {title}
      </p>
      <div className="mt-3 grid gap-3">
        {fields.map((field) => (
          <Field
            key={field.label}
            label={field.label}
            value={field.value}
            onChange={field.onChange}
          />
        ))}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--muted)]">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-2xl border border-[color:var(--card-border)] bg-white px-4 py-3"
      />
    </label>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.18em] text-white/60">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}

function VehicleBody() {
  return (
    <div className="relative mx-auto h-72 w-28 rounded-[32px] bg-[#d2a25f] shadow-inner shadow-[#8a5515]/20">
      <div className="absolute left-1/2 top-4 h-12 w-16 -translate-x-1/2 rounded-[20px] bg-[#f2d7a9]" />
      <div className="absolute left-1/2 top-20 h-12 w-20 -translate-x-1/2 rounded-[18px] bg-[#f2d7a9]" />
      <div className="absolute left-1/2 top-36 h-14 w-16 -translate-x-1/2 rounded-[16px] bg-[#f2d7a9]" />
      <div className="absolute left-1/2 bottom-4 h-12 w-16 -translate-x-1/2 rounded-[20px] bg-[#f2d7a9]" />
      <Hotspot className="left-2 top-22" />
      <Hotspot className="right-2 top-22" />
      <Hotspot className="left-2 bottom-16" />
      <Hotspot className="right-2 bottom-16" />
    </div>
  );
}

function VehicleSide({ right = false }: { right?: boolean }) {
  return (
    <div
      className={`relative mx-auto h-60 w-20 rounded-[28px] bg-[#d2a25f] ${
        right ? "rotate-2" : "-rotate-2"
      }`}
    >
      <div className="absolute left-1/2 top-4 h-12 w-10 -translate-x-1/2 rounded-[14px] bg-[#f2d7a9]" />
      <div className="absolute left-1/2 top-22 h-20 w-12 -translate-x-1/2 rounded-[16px] bg-[#f2d7a9]" />
      <div className="absolute left-1/2 bottom-4 h-12 w-10 -translate-x-1/2 rounded-[14px] bg-[#f2d7a9]" />
      <div className="absolute -left-3 top-12 h-10 w-10 rounded-full border-4 border-[#7c4a10] bg-[#fff8eb]" />
      <div className="absolute -left-3 bottom-12 h-10 w-10 rounded-full border-4 border-[#7c4a10] bg-[#fff8eb]" />
      <Hotspot className="left-1/2 top-24 -translate-x-1/2" />
      <Hotspot className="left-1/2 bottom-20 -translate-x-1/2" />
    </div>
  );
}

function Hotspot({ className }: { className: string }) {
  return (
    <span
      className={`absolute h-4 w-4 rounded-full border-2 border-white bg-[#9f2f2f] shadow ${className}`}
    />
  );
}
