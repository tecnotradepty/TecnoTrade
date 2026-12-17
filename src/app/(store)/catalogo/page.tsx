import { Suspense } from "react";
import type { Metadata } from "next";
import CatalogView from "@/components/CatalogView";

export const metadata: Metadata = {
  title: "Catálogo de Inventario",
  description:
    "Explora los teléfonos, covers y accesorios disponibles en TecnoTrade PTY. Toca cualquier artículo para ver fotos y detalles.",
  openGraph: {
    title: "Catálogo de Inventario | TecnoTrade PTY",
    description:
      "Teléfonos verificados y accesorios disponibles hoy en TecnoTrade PTY.",
    url: "/catalogo",
    images: ["/hero-iphone-ventas.jpg"],
  },
};

function CatalogFallback() {
  return (
    <section className="max-w-7xl mx-auto px-2.5 sm:px-6 pt-3 sm:pt-5">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-5">
        <div className="h-6 w-28 rounded bg-slate-200/75 animate-pulse mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-2 gap-y-4 sm:gap-x-3 sm:gap-y-6">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="animate-pulse">
              <div className="aspect-square w-full rounded-lg bg-slate-200/75" />
              <div className="mt-2 h-3.5 w-4/5 rounded bg-slate-200/75" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <CatalogView />
    </Suspense>
  );
}
