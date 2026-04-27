"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createDraftQuote,
  paymentMethods,
  quoteSources,
  quoteStatuses,
} from "@/lib/demo-data";
import { getQuoteHealth, recalculateQuoteTotals, summarizeSelectedItems } from "@/lib/quote-utils";
import { formatCurrency } from "@/lib/utils";
import type { QuoteAddon, QuoteRecord, QuoteSectionItem, UserProfile } from "@/lib/types";

export function QuoteForm({
  profile,
  recentQuotes,
}: {
  profile: UserProfile;
  recentQuotes: QuoteRecord[];
}) {
  const router = useRouter();
  const [quote, setQuote] = useState(() => createDraftQuote(profile));
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  const selectedItems = useMemo(() => summarizeSelectedItems(quote), [quote]);
  const quoteHealth = useMemo(() => getQuoteHealth(quote), [quote]);
  const recentRecords = useMemo(() => recentQuotes.slice(0, 5), [recentQuotes]);

  const patchQuote = (updater: (current: QuoteRecord) => QuoteRecord) => {
    setQuote((current) => {
      const next = updater(current);
      const recalculated = recalculateQuoteTotals(next.items, next.addons);

      return {
        ...next,
        items: recalculated.items,
        total: recalculated.total,
      };
    });
  };

  const updateItem = (
    itemId: string,
    field: keyof QuoteSectionItem,
    value: string | number | boolean,
  ) => {
    patchQuote((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const updateAddon = (addonId: string, field: keyof QuoteAddon, value: string | number) => {
    patchQuote((current) => ({
      ...current,
      addons: current.addons.map((addon) =>
        addon.id === addonId ? { ...addon, [field]: value } : addon,
      ),
    }));
  };

  const addAddon = () => {
    patchQuote((current) => ({
      ...current,
      addons: [
        ...current.addons,
        {
          id: `addon-${Date.now()}`,
          label: "Nuevo adicional",
          price: 0,
          note: "Describe el servicio adicional",
        },
      ],
    }));
  };

  const removeAddon = (addonId: string) => {
    patchQuote((current) => ({
      ...current,
      addons: current.addons.filter((addon) => addon.id !== addonId),
    }));
  };

  const loadRecentQuote = (recentQuote: QuoteRecord) => {
    setQuote({
      ...recentQuote,
      id: `draft-${recentQuote.id}`,
      quoteNumber: undefined,
      clientName: "",
      document: "",
      phone: "",
      email: "",
      observations: recentQuote.observations ?? "",
      status: "pendiente",
      progress: 15,
    });
    setMessage("Plantilla cargada desde una cotizacion reciente.");
    setSaveState("idle");
  };

  const resetDraft = () => {
    setQuote(createDraftQuote(profile));
    setSaveState("idle");
    setMessage(null);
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
    setQuote(createDraftQuote(profile));
    router.refresh();
  };

  return (
    <section className="grid gap-4">
      <div className="grid gap-4 xl:grid-cols-[1.45fr_0.9fr]">
        <section className="panel rounded-[30px] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                Recepcion de vehiculo
              </p>
              <h2 className="section-title mt-2 text-3xl font-bold">
                Cotizacion nueva
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[color:var(--muted)]">
                Flujo ajustado para tablet: datos del cliente arriba, piezas al centro y
                cierre comercial siempre visible.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <BadgeStat label="Estado" value={quoteHealth.label} tone={quoteHealth.tone} />
              <BadgeStat label="Piezas" value={String(selectedItems.length)} />
              <BadgeStat label="Total" value={formatCurrency(quote.total)} />
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <EditorCard title="Cliente">
              <Field
                label="Nombre del cliente"
                value={quote.clientName}
                onChange={(value) => patchQuote((current) => ({ ...current, clientName: value }))}
                placeholder="Ej. Gabriel Cartagena"
              />
              <Field
                label="Documento"
                value={quote.document}
                onChange={(value) => patchQuote((current) => ({ ...current, document: value }))}
                placeholder="Cedula o NIT"
              />
              <Field
                label="Celular"
                value={quote.phone}
                onChange={(value) => patchQuote((current) => ({ ...current, phone: value }))}
                placeholder="3001234567"
              />
              <Field
                label="Correo"
                value={quote.email ?? ""}
                onChange={(value) => patchQuote((current) => ({ ...current, email: value }))}
                placeholder="cliente@email.com"
              />
            </EditorCard>

            <EditorCard title="Vehiculo">
              <Field
                label="Marca y modelo"
                value={quote.vehicle}
                onChange={(value) => patchQuote((current) => ({ ...current, vehicle: value }))}
                placeholder="Mazda 2 Touring"
              />
              <Field
                label="Placa"
                value={quote.plate}
                onChange={(value) =>
                  patchQuote((current) => ({ ...current, plate: value.toUpperCase() }))
                }
                placeholder="ABC123"
              />
              <Field
                label="Color"
                value={quote.color}
                onChange={(value) => patchQuote((current) => ({ ...current, color: value }))}
                placeholder="Gris titanio"
              />
              <Field
                label="Dias de entrega"
                value={String(quote.promisedDays)}
                onChange={(value) =>
                  patchQuote((current) => ({
                    ...current,
                    promisedDays: Number(value) || 1,
                  }))
                }
                inputMode="numeric"
              />
            </EditorCard>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <SelectField
              label="Canal"
              value={quote.source}
              options={[...quoteSources]}
              onChange={(value) => patchQuote((current) => ({ ...current, source: value }))}
            />
            <SelectField
              label="Pago"
              value={quote.paymentMethod}
              options={[...paymentMethods]}
              onChange={(value) =>
                patchQuote((current) => ({ ...current, paymentMethod: value }))
              }
            />
            <SelectField
              label="Estado comercial"
              value={quote.status}
              options={[...quoteStatuses]}
              onChange={(value) =>
                patchQuote((current) => ({
                  ...current,
                  status: value as QuoteRecord["status"],
                }))
              }
            />
            <Field
              label="Progreso interno"
              value={String(quote.progress)}
              onChange={(value) =>
                patchQuote((current) => ({ ...current, progress: Number(value) || 0 }))
              }
              inputMode="numeric"
            />
          </div>
        </section>

        <section className="grid gap-4">
          <div className="panel rounded-[30px] bg-[color:var(--foreground)] p-5 text-white sm:p-6">
            <p className="text-xs uppercase tracking-[0.22em] text-white/60">Cierre comercial</p>
            <p className="section-title mt-2 text-4xl font-bold">{formatCurrency(quote.total)}</p>
            <p className="mt-2 text-sm text-white/70">
              {selectedItems.length} piezas activas · {quote.addons.length} adicionales
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <SummaryLine label="Asesor" value={profile.fullName} />
              <SummaryLine label="Sede" value={profile.branchName} />
              <SummaryLine label="Entrega" value={`${quote.promisedDays} dias`} />
              <SummaryLine label="Canal" value={quote.source} />
            </div>

            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={saveQuote}
                disabled={saveState === "saving"}
                className="rounded-2xl bg-[color:var(--brand)] px-4 py-3 font-semibold text-white transition hover:bg-[color:var(--brand-deep)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saveState === "saving" ? "Guardando..." : "Guardar cotizacion"}
              </button>
              <button
                type="button"
                onClick={resetDraft}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white"
              >
                Limpiar formulario
              </button>
            </div>

            {message ? (
              <p
                className={`mt-4 text-sm ${
                  saveState === "error" ? "text-[#ffb3b3]" : "text-[#b8f7c8]"
                }`}
              >
                {message}
              </p>
            ) : null}
          </div>

          <div className="panel rounded-[30px] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                  Historial rapido
                </p>
                <h3 className="section-title mt-2 text-2xl font-bold">Cotizaciones recientes</h3>
              </div>
              <span className="rounded-full bg-[color:var(--surface-strong)] px-3 py-1 text-xs font-semibold text-[color:var(--brand-deep)]">
                {recentRecords.length} visibles
              </span>
            </div>

            <div className="mt-5 grid gap-3">
              {recentRecords.length === 0 ? (
                <p className="rounded-2xl bg-[color:var(--surface-strong)] px-4 py-4 text-sm text-[color:var(--muted)]">
                  Aun no hay cotizaciones guardadas para este usuario.
                </p>
              ) : (
                recentRecords.map((recentQuote) => (
                  <button
                    key={recentQuote.id}
                    type="button"
                    onClick={() => loadRecentQuote(recentQuote)}
                    className="rounded-[24px] border border-[color:var(--card-border)] bg-white/75 p-4 text-left transition hover:border-[color:var(--brand)] hover:bg-[color:var(--surface-strong)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          #{recentQuote.quoteNumber ?? "----"} · {recentQuote.vehicle}
                        </p>
                        <p className="mt-1 text-sm text-[color:var(--muted)]">
                          {recentQuote.clientName || "Sin nombre"} · {recentQuote.plate}
                        </p>
                      </div>
                      <strong className="text-sm">{formatCurrency(recentQuote.total)}</strong>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.95fr]">
        <section className="panel rounded-[30px] p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                Lamina y pintura
              </p>
              <h3 className="section-title mt-2 text-2xl font-bold">Piezas afectadas</h3>
            </div>
            <p className="text-sm text-[color:var(--muted)]">
              Activa solo las piezas que vas a incluir en la cotizacion.
            </p>
          </div>

          <div className="mt-5 grid gap-3">
            {quote.items.map((item) => (
              <article
                key={item.id}
                className={`rounded-[24px] border p-4 transition ${
                  item.selected
                    ? "border-[color:var(--brand)] bg-[color:var(--surface-strong)]"
                    : "border-[color:var(--card-border)] bg-white/75"
                }`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex items-start gap-3">
                    <input
                      checked={item.selected}
                      onChange={(event) => updateItem(item.id, "selected", event.target.checked)}
                      type="checkbox"
                      className="mt-1 h-5 w-5 rounded border-[color:var(--brand)] accent-[color:var(--brand)]"
                    />
                    <div>
                      <p className="font-semibold">{item.label}</p>
                      <p className="mt-1 text-sm text-[color:var(--muted)]">
                        {item.side} · {item.process}
                      </p>
                    </div>
                  </div>
                  <strong className="text-lg">{formatCurrency(item.total)}</strong>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <Field
                    label="Lado"
                    value={item.side}
                    onChange={(value) => updateItem(item.id, "side", value)}
                  />
                  <Field
                    label="Proceso"
                    value={item.process}
                    onChange={(value) => updateItem(item.id, "process", value)}
                  />
                  <Field
                    label="Lamina"
                    value={String(item.sheetMetal)}
                    onChange={(value) =>
                      updateItem(item.id, "sheetMetal", Number(value) || 0)
                    }
                    inputMode="numeric"
                  />
                  <Field
                    label="Pintura"
                    value={String(item.paint)}
                    onChange={(value) => updateItem(item.id, "paint", Number(value) || 0)}
                    inputMode="numeric"
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-4">
          <div className="panel rounded-[30px] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                  Resumen tecnico
                </p>
                <h3 className="section-title mt-2 text-2xl font-bold">Piezas seleccionadas</h3>
              </div>
              <span className="rounded-full bg-[color:var(--surface-strong)] px-3 py-1 text-xs font-semibold text-[color:var(--brand-deep)]">
                {selectedItems.length}
              </span>
            </div>

            <div className="mt-5 grid gap-3">
              {selectedItems.length === 0 ? (
                <p className="rounded-2xl bg-[color:var(--surface-strong)] px-4 py-4 text-sm text-[color:var(--muted)]">
                  Todavia no hay piezas activas.
                </p>
              ) : (
                selectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[color:var(--card-border)] bg-white/75 px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="text-sm text-[color:var(--muted)]">
                          {item.side} · {item.process}
                        </p>
                      </div>
                      <strong>{formatCurrency(item.total)}</strong>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="panel rounded-[30px] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                  Adicionales
                </p>
                <h3 className="section-title mt-2 text-2xl font-bold">Detailing y extras</h3>
              </div>
              <button
                type="button"
                onClick={addAddon}
                className="rounded-full bg-[color:var(--brand-soft)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--brand-deep)]"
              >
                Agregar
              </button>
            </div>

            <div className="mt-5 grid gap-3">
              {quote.addons.length === 0 ? (
                <p className="rounded-2xl bg-[color:var(--surface-strong)] px-4 py-4 text-sm text-[color:var(--muted)]">
                  Sin servicios adicionales por ahora.
                </p>
              ) : (
                quote.addons.map((addon) => (
                  <div
                    key={addon.id}
                    className="rounded-[24px] border border-[color:var(--card-border)] bg-white/75 p-4"
                  >
                    <div className="grid gap-3">
                      <div className="grid gap-3 sm:grid-cols-[1fr_140px_auto]">
                        <Field
                          label="Servicio"
                          value={addon.label}
                          onChange={(value) => updateAddon(addon.id!, "label", value)}
                        />
                        <Field
                          label="Valor"
                          value={String(addon.price)}
                          onChange={(value) =>
                            updateAddon(addon.id!, "price", Number(value) || 0)
                          }
                          inputMode="numeric"
                        />
                        <button
                          type="button"
                          onClick={() => removeAddon(addon.id!)}
                          className="mt-7 rounded-2xl border border-[color:var(--card-border)] px-4 py-3 text-sm font-semibold text-[color:var(--danger)]"
                        >
                          Quitar
                        </button>
                      </div>
                      <Field
                        label="Nota"
                        value={addon.note}
                        onChange={(value) => updateAddon(addon.id!, "note", value)}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="panel rounded-[30px] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
              Observaciones
            </p>
            <h3 className="section-title mt-2 text-2xl font-bold">Notas de recepcion</h3>
            <textarea
              value={quote.observations ?? ""}
              onChange={(event) =>
                patchQuote((current) => ({ ...current, observations: event.target.value }))
              }
              className="mt-4 min-h-36 w-full rounded-[24px] border border-[color:var(--card-border)] bg-white px-4 py-4 text-sm leading-6"
              placeholder="Describe rayones, golpes, tonos, piezas para cambio o condiciones de entrega."
            />
          </div>
        </section>
      </div>
    </section>
  );
}

function EditorCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[26px] border border-[color:var(--card-border)] bg-white/80 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
        {title}
      </p>
      <div className="mt-3 grid gap-3">{children}</div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <label className="grid gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--muted)]">
        {label}
      </span>
      <input
        value={value}
        inputMode={inputMode}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="rounded-2xl border border-[color:var(--card-border)] bg-white px-4 py-3 text-sm"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--muted)]">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-2xl border border-[color:var(--card-border)] bg-white px-4 py-3 text-sm"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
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

function BadgeStat({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "ok" | "warn";
}) {
  const tones = {
    default: "bg-white/80 text-[color:var(--foreground)]",
    ok: "bg-[#e4f5e9] text-[color:var(--success)]",
    warn: "bg-[#fff1d9] text-[color:var(--brand-deep)]",
  };

  return (
    <div className={`rounded-[24px] px-4 py-3 ${tones[tone]}`}>
      <p className="text-[11px] uppercase tracking-[0.22em] opacity-70">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
