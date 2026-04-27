import { defaultQuote, sampleQuotes } from "@/lib/demo-data";
import { hasSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { QuoteAddon, QuoteRecord, QuoteSectionItem, QuoteStatus } from "@/lib/types";

type QuoteRow = {
  id: string;
  quote_number: number;
  client_name: string;
  document_number: string;
  phone: string;
  vehicle_make: string;
  vehicle_model: string;
  plate: string;
  color: string;
  source: string;
  payment_method: string;
  branch_name: string;
  advisor_name: string;
  promised_days: number;
  status: QuoteStatus;
  progress: number;
  total_amount: number;
  observations: string | null;
  quote_items: QuoteItemRow[] | null;
  quote_addons: QuoteAddonRow[] | null;
};

type QuoteItemRow = {
  id: string;
  part_name: string;
  side: string;
  process_type: string;
  sheet_metal_amount: number;
  paint_amount: number;
  total_amount: number;
  is_selected: boolean;
};

type QuoteAddonRow = {
  label: string;
  price: number;
  note: string;
};

export async function getQuotes(): Promise<QuoteRecord[]> {
  if (!hasSupabaseEnv()) {
    return sampleQuotes;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return [];
    }

    const { data, error } = await supabase
      .from("quotes")
      .select(
        `
          id,
          quote_number,
          client_name,
          document_number,
          phone,
          vehicle_make,
          vehicle_model,
          plate,
          color,
          source,
          payment_method,
          branch_name,
          advisor_name,
          promised_days,
          status,
          progress,
          total_amount,
          observations,
          quote_items (
            id,
            part_name,
            side,
            process_type,
            sheet_metal_amount,
            paint_amount,
            total_amount,
            is_selected
          ),
          quote_addons (
            label,
            price,
            note
          )
        `,
      )
      .order("created_at", { ascending: false })
      .limit(12);

    if (error) {
      return sampleQuotes;
    }

    if (!data?.length) {
      return [];
    }

    return data.map(mapQuoteRow);
  } catch {
    return sampleQuotes;
  }
}

function mapQuoteRow(row: QuoteRow): QuoteRecord {
  const items: QuoteSectionItem[] =
    row.quote_items?.map((item) => ({
      id: item.id,
      label: item.part_name,
      side: item.side,
      process: item.process_type,
      sheetMetal: item.sheet_metal_amount,
      paint: item.paint_amount,
      total: item.total_amount,
      selected: item.is_selected,
    })) ?? defaultQuote.items;

  const addons: QuoteAddon[] =
    row.quote_addons?.map((addon) => ({
      label: addon.label,
      id: addon.label,
      price: addon.price,
      note: addon.note,
    })) ?? [];

  return {
    id: row.id,
    quoteNumber: row.quote_number,
    clientName: row.client_name,
    document: row.document_number,
    phone: row.phone,
    email: "",
    vehicle: `${row.vehicle_make} ${row.vehicle_model}`.trim(),
    plate: row.plate,
    color: row.color,
    source: row.source,
    paymentMethod: row.payment_method,
    location: row.branch_name,
    advisor: row.advisor_name,
    promisedDays: row.promised_days,
    status: row.status,
    progress: row.progress,
    total: row.total_amount,
    observations: row.observations ?? "",
    addons,
    items,
  };
}
