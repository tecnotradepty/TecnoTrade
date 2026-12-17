import type { Metadata } from "next";
import HomeView from "@/components/HomeView";

export const metadata: Metadata = {
  title: {
    absolute: "TecnoTrade PTY | Equipos Certificados & Taller en Panamá",
  },
  description:
    "Descubre los equipos disponibles, cotiza reparaciones especializadas o vende tu teléfono en TecnoTrade PTY.",
  openGraph: {
    title: "TecnoTrade PTY | Equipos & Taller en Panamá",
    description:
      "Equipos verificados, accesorios y servicio técnico especializado en Ciudad de Panamá.",
    url: "/",
    images: ["/hero-iphone-ventas.jpg"],
  },
};

export default function HomePage() {
  return <HomeView />;
}
