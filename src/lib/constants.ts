import { ProductCategory } from "@/types/inventory";

export const WHATSAPP_NUMBER = "50768529324";
export const INSTAGRAM_HANDLE = "@tecnotradepty";
export const INSTAGRAM_URL = "https://www.instagram.com/tecnotradepty/";
export const GOOGLE_MAPS_URL =
  "https://www.google.com/maps?q=Mobile+Hub+Pty,+C.+Ricardo+Arias+5,+Panam%C3%A1,+Provincia+de+Panam%C3%A1&ftid=0x8faca9a77aef134b:0x20520f48e572172d&entry=gps&shh=CAE&lucs=,94297699,94284454,94231188,94280568,47071704,94218641,94282134,94286869&g_ep=CAISEjI2LjE5LjIuOTEwMjIxOTUwMBgAIIgnKkgsOTQyOTc2OTksOTQyODQ0NTQsOTQyMzExODgsOTQyODA1NjgsNDcwNzE3MDQsOTQyMTg2NDEsOTQyODIxMzQsOTQyODY4NjlCAlBB&skid=78b66149-c412-4190-89b3-86f1842bf2a2&g_st=ic";

export const STORE_ADDRESS = "Mobile Hub Pty, Calle Ricardo Arias 5";
export const STORE_HOURS = "Lunes a Sábado: 10 AM - 7 PM";
export const SITE_URL = "https://tecno-trade.vercel.app";

export const PRODUCT_CATEGORIES: Array<"Todos" | ProductCategory> = [
  "Todos",
  "iPhone",
  "Samsung",
  "Honor",
  "Xiaomi",
  "Pixel",
  "Covers & Fundas",
  "Accesorios",
  "Otros",
];

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function openWhatsAppConsult(modelQuery?: string): void {
  const text = modelQuery
    ? `Consulta: *${modelQuery}*. ¿Disponibilidad y precio?`
    : "Hola, quisiera consultar disponibilidad de equipos o repuestos.";
  window.open(buildWhatsAppUrl(text), "_blank");
}
