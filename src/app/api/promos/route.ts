import { NextResponse } from "next/server";
import { getPromos, savePromos } from "@/lib/storage";
import { DEFAULT_PROMO_CONFIG, normalizePromoConfig } from "@/types/promos";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

// GET: Obtener banners y póster configurados para la portada
export async function GET(_request: Request) {
  const promos = await getPromos();
  return NextResponse.json(promos, {
    headers: NO_CACHE_HEADERS,
  });
}

// PUT: Guardar cambios completos de banners (carrusel horizontal + póster vertical)
export async function PUT(request: Request) {
  try {
    const body = await request.json();

    if (body && body.resetToDefaults === true) {
      const saved = await savePromos(DEFAULT_PROMO_CONFIG);
      return NextResponse.json(saved, {
        headers: NO_CACHE_HEADERS,
      });
    }

    const normalized = normalizePromoConfig(body);
    const saved = await savePromos(normalized);

    return NextResponse.json(saved, {
      headers: NO_CACHE_HEADERS,
    });
  } catch (error) {
    console.error("Error en PUT /api/promos:", error);
    return NextResponse.json(
      { error: "Error al guardar la configuración de banners" },
      { status: 500 }
    );
  }
}
