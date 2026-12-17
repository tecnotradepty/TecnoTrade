"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  MessageCircle,
  SlidersHorizontal,
} from "lucide-react";
import MarketplaceGrid from "@/components/MarketplaceGrid";
import { InventoryProduct } from "@/types/inventory";
import { PRODUCT_CATEGORIES, openWhatsAppConsult } from "@/lib/constants";

type PriceSort = "default" | "asc" | "desc";

export default function CatalogView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [priceSort, setPriceSort] = useState<PriceSort>("default");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const searchQuery = searchParams.get("q") || "";
  const rawCategory = searchParams.get("categoria") || "";
  const brandFilter = useMemo(() => {
    if (!rawCategory) return "Todos";
    const matched = PRODUCT_CATEGORIES.find(
      (cat) => cat.toLowerCase() === rawCategory.toLowerCase()
    );
    return matched || "Todos";
  }, [rawCategory]);

  useEffect(() => {
    let active = true;
    fetch("/api/products", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setProducts(data);
        }
      })
      .catch((err) => console.error("Error al cargar catálogo:", err))
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const setCategoryInUrl = (cat: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "Todos") {
      params.delete("categoria");
    } else {
      params.set("categoria", cat);
    }
    const qs = params.toString();
    router.replace(qs ? `/catalogo?${qs}` : "/catalogo", { scroll: false });
  };

  const clearFilters = () => {
    setPriceSort("default");
    router.replace("/catalogo", { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];
    const q = searchQuery.trim().toLowerCase();

    if (brandFilter !== "Todos") {
      list = list.filter(
        (dev) => dev.category.toLowerCase() === brandFilter.toLowerCase()
      );
    }

    if (q) {
      list = list.filter(
        (dev) =>
          dev.name.toLowerCase().includes(q) ||
          dev.category.toLowerCase().includes(q) ||
          (dev.subtitle && dev.subtitle.toLowerCase().includes(q))
      );
    }

    if (priceSort === "asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (priceSort === "desc") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [products, brandFilter, searchQuery, priceSort]);

  const hasActiveFilters = brandFilter !== "Todos" || priceSort !== "default";
  const hasAnyQuery = hasActiveFilters || searchQuery.trim().length > 0;

  return (
    <section className="max-w-7xl mx-auto px-2.5 sm:px-6 pt-3 sm:pt-5">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-5">
        {/* Cabecera compacta + botón Filtros */}
        <div className="px-0.5 mb-3.5 sm:mb-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#111827] leading-tight">
                {brandFilter !== "Todos" ? brandFilter : "Catálogo"}
              </h1>
              <span className="text-xs text-slate-400 font-medium">
                {isLoading
                  ? "Cargando..."
                  : `${filteredProducts.length} ${
                      filteredProducts.length === 1 ? "artículo" : "artículos"
                    }`}
              </span>
            </div>
            {searchQuery.trim() && (
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                Búsqueda: &ldquo;{searchQuery.trim()}&rdquo;
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openWhatsAppConsult()}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#1B57F2] hover:underline cursor-pointer px-2 py-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              aria-expanded={isFilterOpen}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                isFilterOpen || hasActiveFilters
                  ? "bg-[#EEF4FF] border-[#1B57F2]/30 text-[#1B57F2]"
                  : "bg-[#F1F3F5] border-transparent text-[#111827] hover:bg-slate-200/75"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtros</span>
              {hasActiveFilters && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#1B57F2]" />
              )}
              {isFilterOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Resumen discreto cuando hay filtros activos */}
        {hasAnyQuery && !isFilterOpen && (
          <div className="px-0.5 mb-3.5 flex items-center gap-2 text-xs text-slate-600">
            <span>
              {brandFilter !== "Todos" ? brandFilter : "Todas"}
              {priceSort === "asc" && " · Menor precio"}
              {priceSort === "desc" && " · Mayor precio"}
              {searchQuery.trim() && ` · "${searchQuery.trim()}"`}
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="text-[#1B57F2] font-medium hover:underline cursor-pointer"
            >
              Limpiar
            </button>
          </div>
        )}

        {/* Panel desplegable plano de filtros */}
        {isFilterOpen && (
          <div className="mb-4 bg-[#F8F9FB] border border-slate-200 rounded-xl p-4 space-y-4 animate-scaleIn">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                Categoría
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRODUCT_CATEGORIES.map((cat) => {
                  const selected = brandFilter.toLowerCase() === cat.toLowerCase();
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryInUrl(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? "bg-[#111827] text-white"
                          : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                  Ordenar por precio
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "default", label: "Recientes" },
                      { id: "asc", label: "Menor precio" },
                      { id: "desc", label: "Mayor precio" },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPriceSort(option.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        priceSort === option.id
                          ? "bg-[#1B57F2] text-white"
                          : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 ml-auto">
                {hasAnyQuery && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-medium text-slate-500 hover:text-[#111827] cursor-pointer"
                  >
                    Limpiar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsFilterOpen(false)}
                  className="bg-[#111827] hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors cursor-pointer"
                >
                  Listo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Grid estilo Facebook Marketplace (solo foto y título) */}
        <MarketplaceGrid
          products={filteredProducts}
          isLoading={isLoading}
          skeletonCount={10}
          emptyTitle={
            hasAnyQuery
              ? "Sin resultados con esos filtros"
              : "Aún no hay artículos publicados"
          }
          emptyDescription={
            hasAnyQuery
              ? "Prueba otra búsqueda o limpia los filtros para ver todo el inventario."
              : "Consulta directamente por WhatsApp el stock del día."
          }
          emptyActionLabel={
            hasAnyQuery ? "Limpiar filtros" : "Consultar en WhatsApp"
          }
          onEmptyAction={
            hasAnyQuery
              ? clearFilters
              : () =>
                  openWhatsAppConsult(
                    brandFilter !== "Todos" ? brandFilter : undefined
                  )
          }
        />
      </div>
    </section>
  );
}
