import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SellPhoneSection from "@/components/SellPhoneSection";
import { WHATSAPP_NUMBER } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Vende tu Equipo",
  description:
    "Envía los datos de tu iPhone o Android y recibe una cotización por WhatsApp para compra directa o Trade-In en TecnoTrade PTY.",
  openGraph: {
    title: "Vende tu Equipo | TecnoTrade PTY",
    description:
      "Cotiza tu teléfono por WhatsApp para pago directo o abono en TecnoTrade PTY.",
    url: "/vender",
    images: ["/hero-iphone-ventas.jpg"],
  },
};

export default function SellPage() {
  return (
    <section className="max-w-3xl mx-auto px-3 sm:px-6 pt-5 sm:pt-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#14171F] mb-4 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Volver al inicio</span>
      </Link>

      <SellPhoneSection whatsappNumber={WHATSAPP_NUMBER} />
    </section>
  );
}
