import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { QuoteRecord } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Sesion no valida." }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, full_name, branch_name")
      .eq("id", user.id)
      .single<{ id: string; full_name: string; branch_name: string }>();

    if (!profile) {
      return NextResponse.json({ error: "Perfil no encontrado." }, { status: 403 });
    }

    const quote = (await request.json()) as QuoteRecord;
    const [vehicleMake, ...vehicleModelParts] = quote.vehicle.trim().split(/\s+/);
    const vehicleModel = vehicleModelParts.join(" ") || vehicleMake;

    const { data: savedQuote, error: quoteError } = await supabase
      .from("quotes")
      .insert({
        client_name: quote.clientName,
        document_number: quote.document,
        phone: quote.phone,
        email: quote.email ?? null,
        vehicle_make: vehicleMake ?? "Vehiculo",
        vehicle_model: vehicleModel,
        plate: quote.plate,
        color: quote.color,
        source: quote.source,
        payment_method: quote.paymentMethod,
        branch_name: profile.branch_name,
        advisor_id: profile.id,
        advisor_name: profile.full_name,
        promised_days: quote.promisedDays,
        status: quote.status,
        progress: quote.progress,
        total_amount: quote.total,
        observations: quote.observations ?? null,
      })
      .select("id, quote_number")
      .single<{ id: string; quote_number: number }>();

    if (quoteError || !savedQuote) {
      return NextResponse.json(
        { error: quoteError?.message ?? "No se pudo guardar la cotizacion." },
        { status: 400 },
      );
    }

    const selectedItems = quote.items.filter((item) => item.selected);

    if (selectedItems.length > 0) {
      const { error: itemsError } = await supabase.from("quote_items").insert(
        selectedItems.map((item) => ({
          quote_id: savedQuote.id,
          part_name: item.label,
          side: item.side,
          process_type: item.process,
          sheet_metal_amount: item.sheetMetal,
          paint_amount: item.paint,
          total_amount: item.total,
          is_selected: item.selected,
        })),
      );

      if (itemsError) {
        return NextResponse.json({ error: itemsError.message }, { status: 400 });
      }
    }

    const activeAddons = quote.addons.filter(
      (addon) => addon.price > 0 || addon.note.trim() !== "",
    );

    if (activeAddons.length > 0) {
      const { error: addonsError } = await supabase.from("quote_addons").insert(
        activeAddons.map((addon) => ({
          quote_id: savedQuote.id,
          label: addon.label,
          price: addon.price,
          note: addon.note,
        })),
      );

      if (addonsError) {
        return NextResponse.json({ error: addonsError.message }, { status: 400 });
      }
    }

    return NextResponse.json({ ok: true, quoteNumber: savedQuote.quote_number });
  } catch {
    return NextResponse.json({ error: "Error interno al guardar." }, { status: 500 });
  }
}
