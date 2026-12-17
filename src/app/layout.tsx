import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Cormorant_Garamond,
  Playfair_Display,
} from "next/font/google";
import { SITE_URL } from "@/lib/constants";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["italic", "normal"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["italic", "normal"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TecnoTrade | Equipos Certificados & Taller en Panamá",
    template: "%s | TecnoTrade PTY",
  },
  description:
    "Equipos verificados, accesorios y taller de reparación especializado en Ciudad de Panamá.",
  openGraph: {
    siteName: "TecnoTrade PTY",
    locale: "es_PA",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${cormorant.variable} ${playfair.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#F5F6F8] text-[#14171F] antialiased selection:bg-[#1B57F2] selection:text-white">
        {children}
      </body>
    </html>
  );
}
