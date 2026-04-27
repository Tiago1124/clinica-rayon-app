import type { QuoteRecord, UserProfile } from "@/lib/types";

export const vehiclePartsCatalog = [
  { id: "capot", label: "Capot", side: "Frontal", process: "Pieza completa" },
  { id: "techo", label: "Techo", side: "Superior", process: "Pieza completa" },
  { id: "puerta-delantera-der", label: "Puerta delantera", side: "Derecha", process: "Pieza completa" },
  { id: "puerta-trasera-der", label: "Puerta trasera", side: "Derecha", process: "Pieza completa" },
  { id: "guardabarro-delantero-der", label: "Guardabarro delantero", side: "Derecha", process: "Repintado puntual" },
  { id: "bomper-delantero", label: "Bomper delantero", side: "Frontal", process: "Repintado puntual" },
  { id: "bomper-trasero", label: "Bomper trasero", side: "Trasero", process: "Repintado puntual" },
  { id: "retrovisor-der", label: "Retrovisor", side: "Derecha", process: "Pieza completa" },
] as const;

export const quoteSources = [
  "Trafico normal",
  "Referido",
  "Redes sociales",
  "Pagina web",
  "Call center",
] as const;

export const paymentMethods = [
  "Efectivo",
  "Transferencia",
  "Tarjeta",
  "Financiado",
] as const;

export const quoteStatuses = ["pendiente", "en seguimiento", "aprobada"] as const;

export const defaultQuote: QuoteRecord = {
  id: "COT-2197",
  quoteNumber: 2197,
  clientName: "Gabriel Cartagena",
  document: "16366332",
  phone: "3178008062",
  email: "gabriel.cartagena@email.com",
  vehicle: "Hyundai i10",
  plate: "DMY041",
  color: "Gris",
  source: "Trafico normal",
  paymentMethod: "Efectivo",
  location: "Sede Roosevelt",
  advisor: "Andrea Ruiz",
  promisedDays: 3,
  status: "aprobada",
  progress: 78,
  total: 1050000,
  observations: "Rayon en puerta delantera derecha y golpe leve en bomper delantero.",
  addons: [
    { id: "addon-1", label: "Cristalizado", price: 180000, note: "Acabado final de brillo" },
    { id: "addon-2", label: "Lavado premium", price: 95000, note: "Entrega con presentacion completa" },
  ],
  items: [
    {
      id: "puerta-delantera",
      label: "Puerta delantera",
      side: "Derecha",
      process: "Pieza completa",
      sheetMetal: 220000,
      paint: 180000,
      total: 400000,
      selected: true,
    },
    {
      id: "bomper-delantero",
      label: "Bomper delantero",
      side: "Frontal",
      process: "Repintado puntual",
      sheetMetal: 140000,
      paint: 160000,
      total: 300000,
      selected: true,
    },
    {
      id: "guardabarro",
      label: "Guardabarro delantero",
      side: "Derecha",
      process: "Pieza completa",
      sheetMetal: 120000,
      paint: 135000,
      total: 255000,
      selected: true,
    },
  ],
};

export const sampleQuotes: QuoteRecord[] = [
  defaultQuote,
  {
    ...defaultQuote,
    id: "COT-2198",
    quoteNumber: 2198,
    clientName: "Luisa Fernandez",
    plate: "KRT228",
    advisor: "Miguel Soto",
    total: 860000,
    status: "en seguimiento",
    progress: 52,
    promisedDays: 2,
    observations: "Cliente solicita entrega rapida antes del viernes.",
    addons: [{ id: "addon-3", label: "Cojineria", price: 130000, note: "Limpieza y restauracion" }],
  },
  {
    ...defaultQuote,
    id: "COT-2199",
    quoteNumber: 2199,
    clientName: "Carlos Mina",
    plate: "FDQ910",
    advisor: "Andrea Ruiz",
    total: 1420000,
    status: "aprobada",
    progress: 91,
    promisedDays: 4,
    observations: "Se requiere igualacion de tono en costado derecho.",
    addons: [
      { id: "addon-4", label: "Tungsten", price: 240000, note: "Proteccion adicional de pintura" },
      { id: "addon-5", label: "Dents", price: 120000, note: "Correccion de pequenos golpes" },
    ],
  },
  {
    ...defaultQuote,
    id: "COT-2200",
    quoteNumber: 2200,
    clientName: "Monica Paz",
    plate: "ZXE514",
    advisor: "Daniela Mora",
    total: 590000,
    status: "pendiente",
    progress: 30,
    promisedDays: 1,
    observations: "Pendiente aprobacion por parte del cliente.",
    addons: [{ id: "addon-6", label: "Lavado premium", price: 95000, note: "Entrega con presentacion completa" }],
  },
];

export function createDraftQuote(profile: UserProfile): QuoteRecord {
  return {
    id: `draft-${profile.id}`,
    clientName: "",
    document: "",
    phone: "",
    email: "",
    vehicle: "",
    plate: "",
    color: "",
    source: quoteSources[0],
    paymentMethod: paymentMethods[0],
    location: profile.branchName,
    advisor: profile.fullName,
    promisedDays: 2,
    status: "pendiente",
    progress: 15,
    total: 0,
    observations: "",
    addons: [],
    items: vehiclePartsCatalog.map((part) => ({
      id: part.id,
      label: part.label,
      side: part.side,
      process: part.process,
      sheetMetal: 0,
      paint: 0,
      total: 0,
      selected: false,
    })),
  };
}
