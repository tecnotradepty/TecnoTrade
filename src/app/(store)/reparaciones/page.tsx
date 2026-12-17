import type { Metadata } from "next";
import RepairsView from "@/components/RepairsView";

export const metadata: Metadata = {
  title: "Catálogo de Reparaciones",
  description:
    "Cotiza cambio de pantalla, tapa trasera o puerto de carga para iPhone, Samsung, Honor, Xiaomi y Google con garantía de taller.",
  openGraph: {
    title: "Catálogo de Reparaciones | TecnoTrade PTY",
    description:
      "Tarifas de reparación con instalación profesional y garantía en TecnoTrade PTY.",
    url: "/reparaciones",
    images: ["/hero-iphone-taller.jpg"],
  },
};

export default function RepairsPage() {
  return <RepairsView />;
}
