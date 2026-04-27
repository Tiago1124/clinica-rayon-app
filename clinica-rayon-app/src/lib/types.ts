export type QuoteRole = "asesor" | "gerente";

export type QuoteAddon = {
  id?: string;
  label: string;
  price: number;
  note: string;
};

export type QuoteSectionItem = {
  id: string;
  label: string;
  side: string;
  process: string;
  sheetMetal: number;
  paint: number;
  total: number;
  selected: boolean;
};

export type QuoteStatus = "aprobada" | "pendiente" | "en seguimiento";

export type UserProfile = {
  id: string;
  fullName: string;
  role: QuoteRole;
  phone: string | null;
  branchName: string;
  email: string | null;
};

export type QuoteRecord = {
  id: string;
  quoteNumber?: number;
  clientName: string;
  document: string;
  phone: string;
  email?: string;
  vehicle: string;
  plate: string;
  color: string;
  source: string;
  paymentMethod: string;
  location: string;
  advisor: string;
  promisedDays: number;
  status: QuoteStatus;
  progress: number;
  total: number;
  observations?: string;
  addons: QuoteAddon[];
  items: QuoteSectionItem[];
};
