import { jsPDF } from "jspdf";
import { formatCurrency } from "@/lib/utils";
import type { QuoteRecord } from "@/lib/types";

export function generateQuotePdf(quote: QuoteRecord, generatedBy: string) {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 42;
  let y = 50;

  const selectedItems = quote.items.filter((item) => item.selected || item.total > 0);
  const activeAddons = quote.addons.filter(
    (addon) => addon.price > 0 || addon.note.trim() !== "",
  );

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
  pdf.text(`Generada por ${generatedBy}`, margin, 64);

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

  const reference = quote.quoteNumber ?? quote.plate ?? "sin-referencia";
  pdf.save(`cotizacion-${reference}.pdf`);
}
