import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Clinica del Rayon",
    short_name: "Cotizaciones",
    description: "Modulo mobile-first para cotizaciones de lamina, pintura y estetica automotriz.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7efe3",
    theme_color: "#7c4a10",
    lang: "es-CO",
  };
}
