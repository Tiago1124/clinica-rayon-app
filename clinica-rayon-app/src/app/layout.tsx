import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clinica del Rayon | Cotizaciones",
  description:
    "MVP mobile-first para asesores y gerencia de Clinica del Rayon.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
