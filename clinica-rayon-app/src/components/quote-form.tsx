"use client";

import { jsPDF } from "jspdf";
import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { QuoteDetailsSheet } from "@/components/quote-details-sheet";
import {
  createDraftQuote,
  paymentMethods,
  quoteSources,
  quoteStatuses,
} from "@/lib/demo-data";
import {
  getQuoteHealth,
  recalculateQuoteTotals,
  summarizeSelectedItems,
} from "@/lib/quote-utils";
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
  const [selectedQuote, setSelectedQuote] = useState<QuoteRecord | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  const selectedItems = useMemo(() => summarizeSelectedItems(quote), [quote]);
  const activeAddons = useMemo(
    () => quote.addons.filter((addon) => addon.price > 0 || addon.note.trim() !== ""),
    [quote.addons],
  );
  const quoteHealth = useMemo(() => getQuoteHealth(quote), [quote]);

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

  const loadRecentQuote = (recentQuote: QuoteRecord) => {
    patchQuote(() => ({
      ...createDraftQuote(profile),
      vehicle: recentQuote.vehicle,
      color: recentQuote.color,
      source: recentQuote.source,
      paymentMethod: recentQuote.paymentMethod,
      promisedDays: recentQuote.promisedDays,
      observations: recentQuote.observations ?? "",
      items: recentQuote.items.map((item) => ({
        ...item,
        selected: false,
        sheetMetal: 0,
        paint: 0,
        total: 0,
      })),
      addons: createDraftQuote(profile).addons,
    }));
    setSaveState("idle");
    setMessage("Plantilla cargada desde una cotizacion guardada.");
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

  const downloadPdf = () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 42;
    let y = 50;

    const addLine = (label: string, value: string) => {
      pdf.setFont("helvetica", "bold");
      pdf.text(label, margin, y);
      pdf.setFont("helvetica", "normal");
      pdf.text(value || "-", margin + 110, y);
      y += 18;
    };

    pdf.setFillColor(32, 21, 13);
    pdf.rect(0, 0, 595, 78, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(20);
    pdf.text("Clinica del Rayon - Cotizacion", margin, 48);
    pdf.setFontSize(10);
    pdf.text(`Generada por ${profile.fullName}`, margin, 64);

    pdf.setTextColor(32, 21, 13);
    pdf.setFontSize(11);
    y = 108;
    addLine("Cliente", quote.clientName);
    addLine("Documento", quote.document);
    addLine("Celular", quote.phone);
    addLine("Correo", quote.email ?? "");
    addLine("Vehiculo", quote.vehicle);
    addLine("Placa", quote.plate);
    addLine("Color", quote.color);
    addLine("Canal", quote.source);
    addLine("Pago", quote.paymentMethod);
    addLine("Entrega", `${quote.promisedDays} dias`);

    y += 10;
    pdf.setFont("helvetica", "bold");
    pdf.text("Piezas cotizadas", margin, y);
    y += 20;

    selectedItems.forEach((item) => {
      if (y > 730) {
        pdf.addPage();
        y = 50;
      }
      pdf.setFont("helvetica", "bold");
      pdf.text(`${item.label} - ${item.side}`, margin, y);
      y += 14;
      pdf.setFont("helvetica", "normal");
      pdf.text(
        `Proceso: ${item.process} | Lamina: ${formatCurrency(item.sheetMetal)} | Pintura: ${formatCurrency(item.paint)} | Total: ${formatCurrency(item.total)}`,
        margin,
        y,
      );
      y += 18;
    });

    y += 10;
    pdf.setFont("helvetica", "bold");
    pdf.text("Autodetailing", margin, y);
    y += 20;

    if (activeAddons.length === 0) {
      pdf.setFont("helvetica", "normal");
      pdf.text("Sin adicionales registrados.", margin, y);
      y += 18;
    } else {
      activeAddons.forEach((addon) => {
        if (y > 730) {
          pdf.addPage();
          y = 50;
        }
        pdf.setFont("helvetica", "bold");
        pdf.text(`${addon.label}: ${formatCurrency(addon.price)}`, margin, y);
        y += 14;
        pdf.setFont("helvetica", "normal");
        pdf.text(addon.note || "-", margin, y);
        y += 18;
      });
    }

    if (quote.observations?.trim()) {
      y += 10;
      pdf.setFont("helvetica", "bold");
      pdf.text("Observaciones", margin, y);
      y += 18;
      pdf.setFont("helvetica", "normal");
      const observationLines = pdf.splitTextToSize(quote.observations, 510);
      pdf.text(observationLines, margin, y);
      y += observationLines.length * 14;
    }

    y += 18;
    pdf.setDrawColor(183, 121, 31);
    pdf.line(margin, y, 550, y);
    y += 24;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.text(`Total cotizado: ${formatCurrency(quote.total)}`, margin, y);

    pdf.save(`cotizacion-${quote.plate || "sin-placa"}.pdf`);
  };

  return (
    <>
      <section className="grid gap-4">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="grid gap-4">
            <div className="panel rounded-[28px] p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
                    Nueva cotizacion
                  </p>
                  <h2 className="section-title mt-2 text-3xl font-bold">
                    Recepcion del vehiculo
                  </h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <BadgeStat label="Estado" value={quoteHealth.label} tone={quoteHealth.tone} />
                  <BadgeStat label="Piezas" value={String(selectedItems.length)} />
                  <BadgeStat label="Total" value={formatCurrency(quote.total)} />
                </div>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard title="Cliente">
                <div className="grid gap-3">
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
                </div>
              </SectionCard>

              <SectionCard title="Vehiculo">
                <div className="grid gap-3">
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
                </div>
              </SectionCard>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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

            <SectionCard title="Lamina y pintura">
              <div className="grid gap-3">
                {quote.items.map((item) => (
                  <article
                    key={item.id}
                    className={`rounded-[22px] border p-4 transition ${
                      item.selected
                        ? "border-[color:var(--brand)] bg-[color:var(--surface-strong)]"
                        : "border-[color:var(--card-border)] bg-white/75"
                    }`}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex items-start gap-3">
                        <input
                          checked={item.selected}
                          onChange={(event) =>
                            updateItem(item.id, "selected", event.target.checked)
                          }
                          type="checkbox"
                          className="mt-1 h-5 w-5 rounded border-[color:var(--brand)] accent-[color:var(--brand)]"
                        />
                        <div>
                          <p className="font-semibold">{item.label}</p>
                          <p className="mt-1 text-sm text-[color:var(--muted)]">
                            {item.side} | {item.process}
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
                        onChange={(value) =>
                          updateItem(item.id, "paint", Number(value) || 0)
                        }
                        inputMode="numeric"
                      />
                    </div>
                  </article>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Autodetailing">
              <div className="grid gap-3">
                {quote.addons.map((addon) => (
                  <div
                    key={addon.id}
                    className="rounded-[22px] border border-[color:var(--card-border)] bg-white/75 p-4"
                  >
                    <div className="grid gap-3 md:grid-cols-[1fr_160px]">
                      <div>
                        <p className="font-semibold">{addon.label}</p>
                        <p className="mt-1 text-sm text-[color:var(--muted)]">
                          Define valor y una nota si aplica.
                        </p>
                      </div>
                      <Field
                        label="Valor"
                        value={String(addon.price)}
                        onChange={(value) =>
                          updateAddon(addon.id!, "price", Number(value) || 0)
                        }
                        inputMode="numeric"
                      />
                    </div>
                    <div className="mt-3">
                      <Field
                        label="Nota"
                        value={addon.note}
                        onChange={(value) => updateAddon(addon.id!, "note", value)}
                        placeholder="Detalle del servicio"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Observaciones">
              <textarea
                value={quote.observations ?? ""}
                onChange={(event) =>
                  patchQuote((current) => ({ ...current, observations: event.target.value }))
                }
                className="min-h-36 w-full rounded-[22px] border border-[color:var(--card-border)] bg-white px-4 py-4 text-sm leading-6"
                placeholder="Describe rayones, golpes, tono, piezas para cambio o condiciones de entrega."
              />
            </SectionCard>

            <section className="panel rounded-[28px] bg-[color:var(--foreground)] p-5 text-white xl:hidden">
              <ClosingSummary
                quote={quote}
                selectedItemsCount={selectedItems.length}
                activeAddonsCount={activeAddons.length}
                saveState={saveState}
                message={message}
                onSave={saveQuote}
                onReset={resetDraft}
                onDownloadPdf={downloadPdf}
              />
            </section>
          </div>

          <aside className="grid gap-4 xl:sticky xl:top-6 xl:self-start">
            <section className="panel hidden rounded-[28px] bg-[color:var(--foreground)] p-5 text-white xl:block">
              <ClosingSummary
                quote={quote}
                selectedItemsCount={selectedItems.length}
                activeAddonsCount={activeAddons.length}
                saveState={saveState}
                message={message}
                onSave={saveQuote}
                onReset={resetDraft}
                onDownloadPdf={downloadPdf}
              />
            </section>

            <SectionCard title="Cotizaciones hechas">
              <div className="grid gap-3">
                {recentQuotes.length === 0 ? (
                  <EmptyNote text="Todavia no hay cotizaciones guardadas." />
                ) : (
                  recentQuotes.map((recentQuote) => (
                    <div
                      key={recentQuote.id}
                      className="rounded-[22px] border border-[color:var(--card-border)] bg-white/80 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">
                            #{recentQuote.quoteNumber ?? "----"} | {recentQuote.clientName || "Cliente sin nombre"}
                          </p>
                          <p className="mt-1 text-sm text-[color:var(--muted)]">
                            {recentQuote.vehicle} | {recentQuote.plate}
                          </p>
                        </div>
                        <strong className="text-sm">{formatCurrency(recentQuote.total)}</strong>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedQuote(recentQuote)}
                          className="rounded-xl border border-[color:var(--card-border)] px-3 py-2 text-sm font-semibold"
                        >
                          Ver
                        </button>
                        <button
                          type="button"
                          onClick={() => loadRecentQuote(recentQuote)}
                          className="rounded-xl bg-[color:var(--surface-strong)] px-3 py-2 text-sm font-semibold text-[color:var(--brand-deep)]"
                        >
                          Usar como base
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </SectionCard>
          </aside>
        </div>
      </section>

      {selectedQuote ? (
        <QuoteDetailsSheet quote={selectedQuote} onClose={() => setSelectedQuote(null)} />
      ) : null}
    </>
  );
}

function ClosingSummary({
  quote,
  selectedItemsCount,
  activeAddonsCount,
  saveState,
  message,
  onSave,
  onReset,
  onDownloadPdf,
}: {
  quote: QuoteRecord;
  selectedItemsCount: number;
  activeAddonsCount: number;
  saveState: "idle" | "saving" | "saved" | "error";
  message: string | null;
  onSave: () => void;
  onReset: () => void;
  onDownloadPdf: () => void;
}) {
  return (
    <>
      <p className="text-xs uppercase tracking-[0.22em] text-white/60">Cierre comercial</p>
      <p className="section-title mt-2 text-4xl font-bold">{formatCurrency(quote.total)}</p>
      <div className="mt-4 grid gap-2 rounded-[22px] bg-white/5 p-4">
        <MiniSummary label="Piezas activas" value={String(selectedItemsCount)} />
        <MiniSummary label="Autodetailing" value={String(activeAddonsCount)} />
        <MiniSummary label="Entrega" value={`${quote.promisedDays} dias`} />
        <MiniSummary label="Canal" value={quote.source} />
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <button
          type="button"
          onClick={onSave}
          disabled={saveState === "saving"}
          className="rounded-2xl bg-[color:var(--brand)] px-4 py-3 font-semibold text-white transition hover:bg-[color:var(--brand-deep)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saveState === "saving" ? "Guardando..." : "Guardar cotizacion"}
        </button>
        <button
          type="button"
          onClick={onDownloadPdf}
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white"
        >
          Descargar PDF
        </button>
        <button
          type="button"
          onClick={onReset}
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
    </>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="panel rounded-[28px] p-5 sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
        {title}
      </p>
      <div className="mt-4">{children}</div>
    </section>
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
    <div className={`rounded-[20px] px-4 py-3 ${tones[tone]}`}>
      <p className="text-[11px] uppercase tracking-[0.22em] opacity-70">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}

function MiniSummary({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-white/70">{label}</span>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  );
}

function EmptyNote({ text }: { text: string }) {
  return (
    <p className="rounded-2xl bg-[color:var(--surface-strong)] px-4 py-4 text-sm text-[color:var(--muted)]">
      {text}
    </p>
  );
}
