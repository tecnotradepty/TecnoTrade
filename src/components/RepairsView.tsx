"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  Wrench,
  X,
} from "lucide-react";
import { useCart } from "@/components/CartContext";
import {
  POPULAR_MODELS,
  REPAIR_CATALOG,
  RepairBrand,
  RepairCategory,
  RepairItem,
  isModelMatch,
} from "@/data/repairCatalog";
import { openWhatsAppConsult } from "@/lib/constants";

interface TextSuggestion {
  model: string;
  brand: RepairBrand;
  summaryLine: string;
}

const BRANDS: RepairBrand[] = ["Apple", "Samsung", "Honor", "Xiaomi", "Google"];

const REPAIR_PARTS: Array<{
  id: RepairCategory;
  title: string;
  desc: string;
  icon: typeof Smartphone;
}> = [
  {
    id: "Pantallas",
    title: "Pantalla",
    desc: "Calidades Incell, OLED y Original",
    icon: Smartphone,
  },
  {
    id: "Tapas Traseras",
    title: "Tapa Trasera",
    desc: "Reemplazo de cristal posterior",
    icon: ShieldCheck,
  },
  {
    id: "Puertos de Carga",
    title: "Puerto de Carga",
    desc: "Flex de carga y micrófono",
    icon: Wrench,
  },
];

export default function RepairsView() {
  const { addToCart } = useCart();
  const [repairs, setRepairs] = useState<RepairItem[]>(REPAIR_CATALOG);

  const [directSearchQuery, setDirectSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<RepairBrand | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<RepairCategory | null>(
    null
  );
  const [expandedStep, setExpandedStep] = useState<1 | 2 | 3 | null>(1);

  useEffect(() => {
    let active = true;
    fetch("/api/repairs", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setRepairs(data);
        }
      })
      .catch((err) => console.error("Error al cargar reparaciones:", err));
    return () => {
      active = false;
    };
  }, []);

  const allKnownModels = useMemo(() => {
    const list: { model: string; brand: RepairBrand }[] = [];
    Object.entries(POPULAR_MODELS).forEach(([brand, models]) => {
      models.forEach((m) => list.push({ model: m, brand: brand as RepairBrand }));
    });

    repairs.forEach((r) => {
      if (/series|&|\(/i.test(r.model) || r.model.split("/").length > 3) return;
      const alreadyExists = list.some(
        (existing) =>
          existing.brand === r.brand &&
          isModelMatch(r.model, existing.model, r.brand)
      );
      if (!alreadyExists) {
        list.push({ model: r.model, brand: r.brand });
      }
    });

    return list;
  }, [repairs]);

  const textSuggestions = useMemo<TextSuggestion[]>(() => {
    if (!directSearchQuery.trim()) return [];

    const q = directSearchQuery.toLowerCase().trim();
    const matched = allKnownModels.filter(
      (m) =>
        m.model.toLowerCase().includes(q) || m.brand.toLowerCase().includes(q)
    );

    return matched.slice(0, 7).map((m) => {
      const screenQualities = Array.from(
        new Set(
          repairs
            .filter(
              (item) =>
                item.category === "Pantallas" &&
                item.brand.toLowerCase() === m.brand.toLowerCase() &&
                isModelMatch(item.model, m.model, m.brand)
            )
            .map((s) => s.quality)
        )
      );

      const hasBackCover = repairs.some(
        (item) =>
          item.category === "Tapas Traseras" &&
          item.brand.toLowerCase() === m.brand.toLowerCase() &&
          isModelMatch(item.model, m.model, m.brand)
      );

      const hasPort = repairs.some(
        (item) =>
          item.category === "Puertos de Carga" &&
          item.brand.toLowerCase() === m.brand.toLowerCase() &&
          isModelMatch(item.model, m.model, m.brand)
      );

      const partsText: string[] = [];
      if (screenQualities.length > 0) {
        partsText.push(`Pantalla (${screenQualities.join(", ")})`);
      }
      if (hasBackCover) partsText.push("Tapa");
      if (hasPort) partsText.push("Puerto");

      return {
        model: m.model,
        brand: m.brand,
        summaryLine:
          partsText.length > 0
            ? partsText.join(" · ")
            : "Consultar disponibilidad bajo pedido",
      };
    });
  }, [directSearchQuery, allKnownModels, repairs]);

  const availableModels = useMemo(() => {
    if (!selectedBrand) return [];
    const baseModels = [...(POPULAR_MODELS[selectedBrand] || [])];
    repairs.forEach((r) => {
      if (r.brand !== selectedBrand) return;
      if (/series|&|\(/i.test(r.model) || r.model.split("/").length > 3) return;
      const alreadyExists = baseModels.some((m) =>
        isModelMatch(r.model, m, selectedBrand)
      );
      if (!alreadyExists) {
        baseModels.unshift(r.model);
      }
    });
    return baseModels;
  }, [selectedBrand, repairs]);

  const matchingRepairs = useMemo(() => {
    if (!selectedBrand || !selectedModel || !selectedCategory) return [];

    return repairs.filter(
      (item) =>
        item.brand === selectedBrand &&
        item.category === selectedCategory &&
        isModelMatch(item.model, selectedModel, selectedBrand)
    );
  }, [selectedBrand, selectedModel, selectedCategory, repairs]);

  const handleSelectSuggestion = (suggestion: TextSuggestion) => {
    setSelectedBrand(suggestion.brand);
    setSelectedModel(suggestion.model);
    setSelectedCategory(null);
    setDirectSearchQuery("");
    setExpandedStep(3);
  };

  const handleReset = () => {
    setSelectedBrand(null);
    setSelectedModel(null);
    setSelectedCategory(null);
    setDirectSearchQuery("");
    setExpandedStep(1);
  };

  const hasSelection = Boolean(
    selectedBrand || selectedModel || selectedCategory || directSearchQuery
  );

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-6 pt-5 sm:pt-9 animate-fadeIn">
      {/* Encabezado limpio */}
      <div className="mb-5 sm:mb-7 flex items-end justify-between gap-4 px-0.5 sm:px-0">
        <div>
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-[#14171F]">
            Catálogo de Reparaciones
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Busca tu modelo o elige marca y pieza. Todas las tarifas incluyen
            instalación profesional y garantía de taller.
          </p>
        </div>

        {hasSelection && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#1B57F2] bg-white border border-slate-200 px-3.5 py-2 rounded-full transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpiar</span>
          </button>
        )}
      </div>

      {/* Contenedor principal plano */}
      <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-4 sm:p-7">
        {/* Buscador rápido */}
        <div className="relative mb-6">
          <div className="bg-[#F0F2F5] border border-transparent focus-within:bg-white focus-within:border-slate-300 focus-within:ring-2 focus-within:ring-[#1B57F2]/20 rounded-xl px-4 py-3 flex items-center gap-3 transition-all">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={directSearchQuery}
              onChange={(e) => setDirectSearchQuery(e.target.value)}
              placeholder="Buscar modelo rápido (ej: iPhone 13, Galaxy S23, Honor 90, Redmi Note 13)..."
              className="w-full bg-transparent text-xs sm:text-sm text-[#14171F] focus:outline-none placeholder:text-slate-400"
            />
            {directSearchQuery && (
              <button
                type="button"
                onClick={() => setDirectSearchQuery("")}
                aria-label="Limpiar búsqueda"
                className="text-slate-400 hover:text-[#14171F] p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {directSearchQuery.trim() && (
            <div className="mt-2 bg-white border border-slate-200 rounded-xl shadow-md overflow-hidden divide-y divide-slate-100 animate-fadeIn">
              {textSuggestions.length > 0 ? (
                textSuggestions.map((sug) => (
                  <button
                    key={`${sug.brand}-${sug.model}`}
                    type="button"
                    onClick={() => handleSelectSuggestion(sug)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-1 cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-semibold text-[#14171F]">
                      {sug.model}
                    </span>
                    <span className="text-[11px] sm:text-xs text-[#1B57F2] font-medium">
                      {sug.summaryLine}
                    </span>
                  </button>
                ))
              ) : (
                <div className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>
                    Sin coincidencias exactas para &ldquo;{directSearchQuery}&rdquo;
                  </span>
                  <button
                    type="button"
                    onClick={() => openWhatsAppConsult(directSearchQuery)}
                    className="font-semibold text-[#1B57F2] hover:underline cursor-pointer"
                  >
                    Consultar por WhatsApp
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Pasos de selección */}
        <div className="space-y-3">
          {selectedBrand && selectedModel && selectedCategory && expandedStep === null ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 animate-fadeIn">
              <button
                type="button"
                onClick={() => setExpandedStep(1)}
                className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAFBFD] border border-slate-200 hover:border-slate-300 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-[#1B57F2] shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                      1. Marca
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-[#14171F] truncate block">
                      {selectedBrand}
                    </span>
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
              </button>

              <button
                type="button"
                onClick={() => setExpandedStep(2)}
                className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAFBFD] border border-slate-200 hover:border-slate-300 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-[#1B57F2] shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                      2. Modelo
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-[#14171F] truncate block">
                      {selectedModel}
                    </span>
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
              </button>

              <button
                type="button"
                onClick={() => setExpandedStep(3)}
                className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAFBFD] border border-slate-200 hover:border-slate-300 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-[#1B57F2] shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                      3. Pieza
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-[#14171F] truncate block">
                      {selectedCategory}
                    </span>
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
              </button>
            </div>
          ) : (
            <>
              {/* PASO 1: MARCA */}
              {selectedBrand && expandedStep !== 1 ? (
                <button
                  type="button"
                  onClick={() => setExpandedStep(1)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAFBFD] border border-slate-200 hover:border-slate-300 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#1B57F2] shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                        1. Marca
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#14171F]">
                        {selectedBrand}
                      </span>
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ) : (
                <div className="bg-[#FAFBFD] border border-slate-200/80 p-4 sm:p-5 rounded-2xl">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      1. Selecciona la marca
                    </span>
                    {selectedBrand && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedStep(
                            selectedModel ? (selectedCategory ? null : 3) : 2
                          )
                        }
                        className="text-xs text-[#1B57F2] font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <span>Plegar</span>
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {BRANDS.map((brand) => (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => {
                          setSelectedBrand(brand);
                          setSelectedModel(null);
                          setSelectedCategory(null);
                          setExpandedStep(2);
                        }}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                          selectedBrand === brand
                            ? "bg-[#1B57F2] border-[#1B57F2] text-white"
                            : "bg-white border-slate-200 text-[#14171F] hover:border-slate-400"
                        }`}
                      >
                        {brand}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* PASO 2: MODELO */}
              {selectedBrand &&
                (selectedModel && expandedStep !== 2 ? (
                  <button
                    type="button"
                    onClick={() => setExpandedStep(2)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAFBFD] border border-slate-200 hover:border-slate-300 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#1B57F2] shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          2. Modelo
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-[#14171F]">
                          {selectedModel}
                        </span>
                      </div>
                    </div>
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ) : (
                  <div className="bg-[#FAFBFD] border border-slate-200/80 p-4 sm:p-5 rounded-2xl">
                    <div className="flex items-center justify-between mb-3 gap-2">
                      <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        2. Modelo de {selectedBrand}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400">
                          {availableModels.length} disponibles
                        </span>
                        {selectedModel && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedStep(selectedCategory ? null : 3)
                            }
                            className="text-xs text-[#1B57F2] font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <span>Plegar</span>
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 sm:gap-2 max-h-60 overflow-y-auto pr-1">
                      {availableModels.map((model) => (
                        <button
                          key={model}
                          type="button"
                          onClick={() => {
                            setSelectedModel(model);
                            setSelectedCategory(null);
                            setExpandedStep(3);
                          }}
                          className={`text-xs px-3.5 py-2 rounded-xl font-medium border transition-colors cursor-pointer ${
                            selectedModel === model
                              ? "bg-[#1B57F2] border-[#1B57F2] text-white"
                              : "bg-white border-slate-200 text-[#14171F] hover:border-slate-400"
                          }`}
                        >
                          {model}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

              {/* PASO 3: PIEZA */}
              {selectedModel &&
                (selectedCategory && expandedStep !== 3 ? (
                  <button
                    type="button"
                    onClick={() => setExpandedStep(3)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAFBFD] border border-slate-200 hover:border-slate-300 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#1B57F2] shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          3. Pieza
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-[#14171F]">
                          {selectedCategory}
                        </span>
                      </div>
                    </div>
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ) : (
                  <div className="bg-[#FAFBFD] border border-slate-200/80 p-4 sm:p-5 rounded-2xl">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        3. Pieza requerida para {selectedModel}
                      </span>
                      {selectedCategory && (
                        <button
                          type="button"
                          onClick={() => setExpandedStep(null)}
                          className="text-xs text-[#1B57F2] font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <span>Plegar</span>
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {REPAIR_PARTS.map((cat) => {
                        const isSelected = selectedCategory === cat.id;
                        const IconComp = cat.icon;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              setSelectedCategory(cat.id);
                              setExpandedStep(null);
                            }}
                            className={`p-4 rounded-xl text-left border transition-colors flex items-start gap-3 cursor-pointer ${
                              isSelected
                                ? "bg-[#1B57F2] border-[#1B57F2] text-white"
                                : "bg-white border-slate-200 text-[#14171F] hover:border-slate-400"
                            }`}
                          >
                            <div
                              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? "bg-white/20 text-white"
                                  : "bg-[#EEF4FF] text-[#1B57F2]"
                              }`}
                            >
                              <IconComp className="w-4.5 h-4.5" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm">{cat.title}</p>
                              <p
                                className={`text-xs mt-0.5 ${
                                  isSelected ? "text-blue-100" : "text-slate-500"
                                }`}
                              >
                                {cat.desc}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </>
          )}

          {/* RESULTADOS */}
          {selectedBrand && selectedModel && selectedCategory ? (
            <div className="pt-6 animate-fadeIn">
              <div className="mb-4">
                <span className="text-[11px] text-[#1B57F2] uppercase tracking-wider font-semibold block">
                  Cotización · {selectedModel}
                </span>
                <h2 className="text-base sm:text-lg font-bold text-[#14171F] mt-0.5">
                  {selectedCategory} disponibles
                </h2>
              </div>

              {matchingRepairs.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  {matchingRepairs.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                              item.quality === "Original" ||
                              item.quality === "Servipack"
                                ? "bg-[#EEF4FF] text-[#1B57F2]"
                                : item.quality === "OLED"
                                ? "bg-[#14171F] text-white"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {item.quality}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Incluye instalación
                          </span>
                        </div>

                        <h3 className="font-semibold text-sm sm:text-base text-[#14171F]">
                          {item.model}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 mb-5">
                          Repuesto verificado con garantía de taller.
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                            Tarifa
                          </span>
                          <span className="text-xl sm:text-2xl font-bold text-[#14171F] tracking-tight">
                            ${item.price.toFixed(2)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              id: item.id,
                              title: `${item.model} (${item.category})`,
                              subtitle: `Calidad: ${item.quality}`,
                              price: item.price,
                            })
                          }
                          className="bg-[#1B57F2] hover:bg-[#154BE0] text-white text-xs font-semibold px-4 py-2 rounded-full inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Añadir</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-7 rounded-2xl bg-[#FAFBFD] border border-slate-200 text-center text-slate-600 text-xs">
                  <p>Esta pieza específica se maneja bajo pedido directo en almacén.</p>
                  <button
                    type="button"
                    onClick={() =>
                      openWhatsAppConsult(`${selectedModel} - ${selectedCategory}`)
                    }
                    className="mt-4 bg-[#14171F] hover:bg-slate-800 text-white text-xs font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Consultar disponibilidad en WhatsApp</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#FAFBFD] border border-dashed border-slate-200 rounded-xl p-4 text-center text-slate-500 text-xs">
              Especifica el equipo y la pieza para ver las tarifas exactas y añadirlas a tu pedido.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
