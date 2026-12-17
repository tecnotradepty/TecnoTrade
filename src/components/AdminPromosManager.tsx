"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  ChevronDown,
  ChevronUp,
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { compressImageToDataUrl } from "@/lib/imageCompression";
import {
  BannerMode,
  DEFAULT_PROMO_CONFIG,
  HorizontalPromoBanner,
  PromoConfig,
  VerticalPromoPoster,
  sanitizePromoHref,
} from "@/types/promos";

interface AdminPromosManagerProps {
  showNotification: (message: string, type: "success" | "error") => void;
  registerOpenCreate?: (fn: (() => void) | null) => void;
  onCountChange?: (count: number) => void;
}

const DESTINATION_PRESETS = [
  { label: "Catálogo", href: "/catalogo" },
  { label: "Vende tu equipo", href: "/vender" },
  { label: "Reparaciones", href: "/reparaciones" },
  { label: "iPhone", href: "/catalogo?categoria=iPhone" },
];

const HORIZONTAL_ART_PRESETS = [
  { label: "Compramos iPhone", src: "/promos/promo-tradein-horizontal.jpg" },
  { label: "Pantallas y tapas", src: "/promos/promo-repairs-horizontal.jpg" },
  { label: "iPhone estudio", src: "/hero-iphone.jpg" },
];

export default function AdminPromosManager({
  showNotification,
  registerOpenCreate,
  onCountChange,
}: AdminPromosManagerProps) {
  const [config, setConfig] = useState<PromoConfig>(DEFAULT_PROMO_CONFIG);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Modal Banner Horizontal
  const [isHorizontalModalOpen, setIsHorizontalModalOpen] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bMode, setBMode] = useState<BannerMode>("image");
  const [bLabel, setBLabel] = useState("");
  const [bImage, setBImage] = useState("");
  const [bLinkHref, setBLinkHref] = useState("/catalogo");
  const [bEnabled, setBEnabled] = useState(true);
  const [bEyebrow, setBEyebrow] = useState("TecnoTrade PTY");
  const [bTitlePrefix, setBTitlePrefix] = useState("Equipos");
  const [bTitleAccent, setBTitleAccent] = useState("certificados.");
  const [bSubtitle, setBSubtitle] = useState("iPhone, Android y accesorios");
  const [bCtaLabel, setBCtaLabel] = useState("Ver catálogo");

  // Modal Póster Vertical
  const [isVerticalModalOpen, setIsVerticalModalOpen] = useState(false);
  const [vTitle, setVTitle] = useState(DEFAULT_PROMO_CONFIG.verticalPoster.title);
  const [vCaptionLeft, setVCaptionLeft] = useState(
    DEFAULT_PROMO_CONFIG.verticalPoster.captionLeft
  );
  const [vCtaLabel, setVCtaLabel] = useState(
    DEFAULT_PROMO_CONFIG.verticalPoster.ctaLabel
  );
  const [vImage, setVImage] = useState(DEFAULT_PROMO_CONFIG.verticalPoster.image);
  const [vLinkHref, setVLinkHref] = useState(
    DEFAULT_PROMO_CONFIG.verticalPoster.linkHref
  );
  const [vEnabled, setVEnabled] = useState(true);

  // Carga de imagen compartida
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const horizontalFileRef = useRef<HTMLInputElement>(null);
  const horizontalCameraRef = useRef<HTMLInputElement>(null);
  const verticalFileRef = useRef<HTMLInputElement>(null);
  const verticalCameraRef = useRef<HTMLInputElement>(null);

  const showNotificationRef = useRef(showNotification);
  const onCountChangeRef = useRef(onCountChange);
  const registerOpenCreateRef = useRef(registerOpenCreate);

  useEffect(() => {
    showNotificationRef.current = showNotification;
    onCountChangeRef.current = onCountChange;
    registerOpenCreateRef.current = registerOpenCreate;
  });

  useEffect(() => {
    let active = true;
    fetch("/api/promos", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PromoConfig | null) => {
        if (active && data && Array.isArray(data.horizontalBanners)) {
          setConfig(data);
          onCountChangeRef.current?.(data.horizontalBanners.length);
        }
      })
      .catch(() => {
        if (active) {
          showNotificationRef.current("Error al cargar banners de portada", "error");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const persistConfig = async (
    nextConfig: PromoConfig,
    successMsg: string
  ): Promise<boolean> => {
    const previous = config;
    setConfig(nextConfig);
    onCountChange?.(nextConfig.horizontalBanners.length);
    setIsSaving(true);

    try {
      const res = await fetch("/api/promos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextConfig),
      });

      if (!res.ok) {
        throw new Error("Save failed");
      }

      const saved = (await res.json()) as PromoConfig;
      setConfig(saved);
      onCountChange?.(saved.horizontalBanners.length);
      showNotification(successMsg, "success");
      return true;
    } catch {
      setConfig(previous);
      onCountChange?.(previous.horizontalBanners.length);
      showNotification("No se pudieron guardar los cambios en el servidor", "error");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenCreateBanner = () => {
    setEditingBannerId(null);
    setBMode("image");
    setBLabel("");
    setBImage("/promos/promo-tradein-horizontal.jpg");
    setBLinkHref("/catalogo");
    setBEnabled(true);
    setBEyebrow("TecnoTrade PTY");
    setBTitlePrefix("Equipos");
    setBTitleAccent("certificados.");
    setBSubtitle("iPhone, Android y accesorios");
    setBCtaLabel("Ver catálogo");
    setIsHorizontalModalOpen(true);
  };

  const openCreateRef = useRef(handleOpenCreateBanner);
  useEffect(() => {
    openCreateRef.current = handleOpenCreateBanner;
  });

  useEffect(() => {
    const reg = registerOpenCreateRef.current;
    reg?.(() => openCreateRef.current());
    return () => {
      reg?.(null);
    };
  }, []);

  const handleOpenEditBanner = (banner: HorizontalPromoBanner) => {
    setEditingBannerId(banner.id);
    setBMode(banner.mode);
    setBLabel(banner.label);
    setBImage(banner.image);
    setBLinkHref(banner.linkHref);
    setBEnabled(banner.enabled);
    setBEyebrow(banner.eyebrow || "TecnoTrade PTY");
    setBTitlePrefix(banner.titlePrefix || "Equipos");
    setBTitleAccent(banner.titleAccent || "certificados.");
    setBSubtitle(banner.subtitle || "iPhone, Android y accesorios");
    setBCtaLabel(banner.ctaLabel || "Ver catálogo");
    setIsHorizontalModalOpen(true);
  };

  const handleUploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "horizontal" | "vertical"
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      setIsUploadingImage(true);
      const maxDim = target === "horizontal" ? 1600 : 1400;
      const compressed = await compressImageToDataUrl(file, maxDim, 0.85);
      if (target === "horizontal") {
        setBImage(compressed);
      } else {
        setVImage(compressed);
      }
      showNotification("Imagen optimizada y cargada", "success");
    } catch {
      showNotification("No se pudo procesar la imagen", "error");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSaveHorizontalBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || isUploadingImage) return;

    const fallbackLabel =
      bMode === "flagship"
        ? `${bTitlePrefix || "Equipos"} ${bTitleAccent || ""}`.trim()
        : "Banner promocional";

    const nextBanner: HorizontalPromoBanner = {
      id: editingBannerId || `banner-${Date.now()}`,
      mode: bMode,
      label: bLabel.trim() || fallbackLabel,
      image:
        bImage.trim() ||
        (bMode === "flagship"
          ? "/hero-iphone.jpg"
          : "/promos/promo-tradein-horizontal.jpg"),
      linkHref: sanitizePromoHref(bLinkHref, "/catalogo"),
      enabled: bEnabled,
      ...(bMode === "flagship"
        ? {
            eyebrow: bEyebrow.trim() || "TecnoTrade PTY",
            titlePrefix: bTitlePrefix.trim() || "Equipos",
            titleAccent: bTitleAccent.trim(),
            subtitle: bSubtitle.trim(),
            ctaLabel: bCtaLabel.trim() || "Ver catálogo",
          }
        : {}),
    };

    const nextList = editingBannerId
      ? config.horizontalBanners.map((b) =>
          b.id === editingBannerId ? nextBanner : b
        )
      : [...config.horizontalBanners, nextBanner];

    const ok = await persistConfig(
      { ...config, horizontalBanners: nextList },
      editingBannerId
        ? "Banner actualizado en la portada"
        : "Nuevo banner agregado al carrusel"
    );
    if (ok) {
      setIsHorizontalModalOpen(false);
    }
  };

  const handleMoveBanner = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= config.horizontalBanners.length) return;
    const nextList = [...config.horizontalBanners];
    const [moved] = nextList.splice(index, 1);
    nextList.splice(targetIdx, 0, moved);
    await persistConfig(
      { ...config, horizontalBanners: nextList },
      "Orden del carrusel actualizado"
    );
  };

  const handleToggleBanner = async (banner: HorizontalPromoBanner) => {
    const activeCount = config.horizontalBanners.filter((b) => b.enabled).length;
    if (banner.enabled && activeCount <= 1) {
      showNotification(
        "Debe quedar al menos 1 banner visible en el carrusel",
        "error"
      );
      return;
    }

    const nextList = config.horizontalBanners.map((b) =>
      b.id === banner.id ? { ...b, enabled: !b.enabled } : b
    );
    await persistConfig(
      { ...config, horizontalBanners: nextList },
      banner.enabled ? "Banner ocultado de la portada" : "Banner activado en portada"
    );
  };

  const handleDeleteBanner = async (banner: HorizontalPromoBanner) => {
    if (config.horizontalBanners.length <= 1) {
      showNotification(
        "Debe quedar al menos 1 banner en el carrusel; edítalo en lugar de eliminarlo.",
        "error"
      );
      return;
    }

    if (!confirm(`¿Eliminar el banner "${banner.label}" del carrusel?`)) {
      return;
    }

    const remaining = config.horizontalBanners.filter((b) => b.id !== banner.id);
    // Si todos los restantes estaban ocultos, activar el primero automáticamente
    if (!remaining.some((b) => b.enabled) && remaining[0]) {
      remaining[0] = { ...remaining[0], enabled: true };
    }

    await persistConfig(
      { ...config, horizontalBanners: remaining },
      "Banner eliminado del carrusel"
    );
  };

  const handleOpenEditVertical = () => {
    const vp = config.verticalPoster;
    setVTitle(vp.title);
    setVCaptionLeft(vp.captionLeft);
    setVCtaLabel(vp.ctaLabel);
    setVImage(vp.image);
    setVLinkHref(vp.linkHref);
    setVEnabled(vp.enabled);
    setIsVerticalModalOpen(true);
  };

  const handleSaveVertical = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || isUploadingImage) return;

    const nextVertical: VerticalPromoPoster = {
      enabled: vEnabled,
      title: vTitle.trim() || "Póster promocional TecnoTrade",
      captionLeft: vCaptionLeft.trim() || "Taller especializado",
      ctaLabel: vCtaLabel.trim() || "Ir al cotizador",
      image: vImage.trim() || "/promos/promo-repairs-vertical.jpg",
      linkHref: sanitizePromoHref(vLinkHref, "/reparaciones"),
    };

    const ok = await persistConfig(
      { ...config, verticalPoster: nextVertical },
      "Póster vertical actualizado en la portada"
    );
    if (ok) {
      setIsVerticalModalOpen(false);
    }
  };

  const handleToggleVertical = async () => {
    const nextEnabled = !config.verticalPoster.enabled;
    await persistConfig(
      {
        ...config,
        verticalPoster: { ...config.verticalPoster, enabled: nextEnabled },
      },
      nextEnabled ? "Póster vertical activado" : "Póster vertical ocultado"
    );
  };

  const handleResetDefaults = async () => {
    if (
      !confirm(
        "¿Restaurar los 3 banners originales y el póster vertical por defecto? Se perderán las personalizaciones actuales de portada."
      )
    ) {
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/promos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToDefaults: true }),
      });
      if (!res.ok) throw new Error("Reset failed");
      const saved = (await res.json()) as PromoConfig;
      setConfig(saved);
      onCountChange?.(saved.horizontalBanners.length);
      showNotification("Banners restaurados a los originales", "success");
    } catch {
      showNotification("No se pudieron restaurar los banners", "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-16 text-center border border-black/[0.05]">
        <p className="text-xs text-zinc-500">Cargando configuración de banners...</p>
      </div>
    );
  }

  const activeBannerCount = config.horizontalBanners.filter((b) => b.enabled).length;

  return (
    <div className="space-y-8">
      {/* Métricas y acción restaurar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-black/[0.05] shadow-xs">
          <span className="text-xs font-medium text-zinc-500 block">
            Banners en Carrusel
          </span>
          <span className="text-2xl font-bold text-zinc-900 mt-1 block">
            {config.horizontalBanners.length}
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/[0.05] shadow-xs">
          <span className="text-xs font-medium text-zinc-500 block">
            Visibles Activos
          </span>
          <span className="text-2xl font-bold text-emerald-600 mt-1 block">
            {activeBannerCount}
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/[0.05] shadow-xs">
          <span className="text-xs font-medium text-zinc-500 block">
            Póster Vertical
          </span>
          <span
            className={`text-sm font-bold mt-2 block ${
              config.verticalPoster.enabled ? "text-emerald-600" : "text-zinc-400"
            }`}
          >
            {config.verticalPoster.enabled ? "Visible (3:4)" : "Oculto"}
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/[0.05] shadow-xs flex items-center justify-center">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleResetDefaults}
            className="text-xs font-semibold text-zinc-600 hover:text-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar originales</span>
          </button>
        </div>
      </div>

      {/* SECCIÓN 1: CARRUSEL DE BANNERS HORIZONTALES (16:9) */}
      <div className="bg-white rounded-3xl border border-black/[0.05] shadow-xs p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-900">
              Carrusel Principal (Horizontales 16:9)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Estos banners rotan automáticamente arriba de la portada y se navegan con los puntitos.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreateBanner}
            className="bg-zinc-900 hover:bg-black text-white text-xs font-semibold px-4 py-2.5 rounded-full inline-flex items-center gap-1.5 transition-colors cursor-pointer btn-tactile"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo Banner</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {config.horizontalBanners.map((banner, index) => (
            <div
              key={banner.id}
              className={`rounded-2xl border p-3.5 flex flex-col justify-between transition-all ${
                banner.enabled
                  ? "bg-[#FAF9F8] border-black/[0.06]"
                  : "bg-zinc-100/70 border-zinc-200 opacity-70"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="bg-zinc-900 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    Banner #{index + 1}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                      banner.enabled
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-zinc-200 text-zinc-600"
                    }`}
                  >
                    {banner.enabled ? "Visible" : "Oculto"}
                  </span>
                </div>

                {/* Preview 16:9 */}
                <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-black/[0.06] bg-white mb-3">
                  {banner.mode === "flagship" ? (
                    <div className="w-full h-full grid grid-cols-12">
                      <div className="col-span-7 bg-[#111827] p-3 flex flex-col justify-between">
                        <span className="text-[8px] font-bold uppercase tracking-wider text-[#7FA6FF]">
                          {banner.eyebrow || "TecnoTrade PTY"}
                        </span>
                        <div className="leading-tight">
                          <span className="text-xs font-bold text-white block">
                            {banner.titlePrefix || "Equipos"}
                          </span>
                          <span className="font-corporate-cursive text-sm font-semibold text-[#7FA6FF] block">
                            {banner.titleAccent || "certificados."}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 w-fit bg-[#1B57F2] text-white text-[8px] font-semibold px-2 py-0.5 rounded-full">
                          {banner.ctaLabel || "Ver catálogo"}
                          <ArrowRight className="w-2.5 h-2.5" />
                        </span>
                      </div>
                      <div className="col-span-5 bg-white flex items-center justify-center p-2">
                        <img
                          src={banner.image || "/hero-iphone.jpg"}
                          alt={banner.label}
                          className="w-4/5 h-auto object-contain mix-blend-multiply"
                        />
                      </div>
                    </div>
                  ) : (
                    <img
                      src={banner.image}
                      alt={banner.label}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <h3 className="text-sm font-semibold text-zinc-900 line-clamp-1">
                  {banner.label}
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                  Destino: <span className="font-medium text-zinc-700">{banner.linkHref}</span>
                </p>
              </div>

              {/* Controles de orden, visibilidad, editar y borrar */}
              <div className="pt-3 mt-3 border-t border-black/[0.06] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0 || isSaving}
                    onClick={() => handleMoveBanner(index, -1)}
                    title="Mover antes"
                    aria-label="Mover antes"
                    className="p-1.5 rounded-lg bg-white border border-black/[0.06] text-zinc-600 hover:text-black disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === config.horizontalBanners.length - 1 || isSaving}
                    onClick={() => handleMoveBanner(index, 1)}
                    title="Mover después"
                    aria-label="Mover después"
                    className="p-1.5 rounded-lg bg-white border border-black/[0.06] text-zinc-600 hover:text-black disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleToggleBanner(banner)}
                    title={banner.enabled ? "Ocultar banner" : "Mostrar banner"}
                    aria-label={banner.enabled ? "Ocultar banner" : "Mostrar banner"}
                    className="p-1.5 rounded-lg bg-white border border-black/[0.06] text-zinc-600 hover:text-black cursor-pointer"
                  >
                    {banner.enabled ? (
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleOpenEditBanner(banner)}
                    title="Editar banner"
                    aria-label="Editar banner"
                    className="p-1.5 rounded-lg bg-white border border-black/[0.06] text-zinc-700 hover:text-black cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleDeleteBanner(banner)}
                    title="Eliminar banner"
                    aria-label="Eliminar banner"
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECCIÓN 2: PÓSTER VERTICAL DERECHO (3:4) */}
      <div className="bg-white rounded-3xl border border-black/[0.05] shadow-xs p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            <div className="w-28 sm:w-36 aspect-[3/4] rounded-2xl overflow-hidden border border-black/[0.08] bg-[#FAF9F8] shrink-0">
              <img
                src={config.verticalPoster.image}
                alt={config.verticalPoster.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <span
                className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                  config.verticalPoster.enabled
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-zinc-100 text-zinc-500"
                }`}
              >
                {config.verticalPoster.enabled ? "Visible en Portada" : "Oculto"}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-zinc-900">
                Póster Lateral Vertical (3:4)
              </h2>
              <p className="text-xs text-zinc-600 line-clamp-2 max-w-md">
                {config.verticalPoster.title}
              </p>
              <p className="text-[11px] text-zinc-500">
                Pie: <span className="font-medium text-zinc-700">{config.verticalPoster.captionLeft}</span> ·{" "}
                Enlace: <span className="font-medium text-zinc-700">{config.verticalPoster.ctaLabel}</span> (
                {config.verticalPoster.linkHref})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-center shrink-0">
            <button
              type="button"
              disabled={isSaving}
              onClick={handleToggleVertical}
              className="px-4 py-2.5 rounded-full text-xs font-semibold border border-black/[0.08] bg-[#FAF9F8] hover:bg-zinc-200/70 text-zinc-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {config.verticalPoster.enabled ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Ocultar</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Mostrar</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleOpenEditVertical}
              className="bg-zinc-900 hover:bg-black text-white text-xs font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 transition-colors cursor-pointer btn-tactile"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editar Póster Vertical</span>
            </button>
          </div>
        </div>
      </div>

      {/* MODAL: CREAR / EDITAR BANNER HORIZONTAL */}
      {isHorizontalModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white w-full max-w-xl rounded-[2.2rem] shadow-2xl border border-black/[0.08] p-6 sm:p-8 my-8 animate-scaleIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-black/[0.06] mb-5">
              <div>
                <h3 className="font-semibold text-lg sm:text-xl text-zinc-900">
                  {editingBannerId ? "Editar Banner Horizontal" : "Nuevo Banner Horizontal"}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Proporción recomendada 16:9 para evitar recortes en el carrusel
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHorizontalModalOpen(false)}
                className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveHorizontalBanner} className="space-y-4">
              {/* Tipo de Banner */}
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                  Estilo del banner
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBMode("image")}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      bMode === "image"
                        ? "bg-zinc-900 border-zinc-900 text-white"
                        : "bg-[#FAF9F8] border-black/[0.06] text-zinc-700 hover:border-black/20"
                    }`}
                  >
                    <span className="text-xs font-semibold block">Arte completo 16:9</span>
                    <span
                      className={`text-[10px] block mt-0.5 ${
                        bMode === "image" ? "text-zinc-300" : "text-zinc-500"
                      }`}
                    >
                      Flyer o imagen promocional
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBMode("flagship")}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      bMode === "flagship"
                        ? "bg-zinc-900 border-zinc-900 text-white"
                        : "bg-[#FAF9F8] border-black/[0.06] text-zinc-700 hover:border-black/20"
                    }`}
                  >
                    <span className="text-xs font-semibold block">Portada con texto</span>
                    <span
                      className={`text-[10px] block mt-0.5 ${
                        bMode === "flagship" ? "text-zinc-300" : "text-zinc-500"
                      }`}
                    >
                      Fondo oscuro + título + foto
                    </span>
                  </button>
                </div>
              </div>

              {/* Preview en vivo */}
              <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-black/[0.08] bg-[#FAF9F8]">
                {bMode === "flagship" ? (
                  <div className="w-full h-full grid grid-cols-12">
                    <div className="col-span-7 bg-[#111827] p-4 sm:p-5 flex flex-col justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#7FA6FF]">
                        {bEyebrow || "TecnoTrade PTY"}
                      </span>
                      <div>
                        <span className="text-lg sm:text-xl font-bold text-white block leading-tight">
                          {bTitlePrefix || "Equipos"}
                        </span>
                        <span className="font-corporate-cursive text-xl sm:text-2xl font-semibold text-[#7FA6FF] block leading-tight">
                          {bTitleAccent || "certificados."}
                        </span>
                        {bSubtitle && (
                          <span className="text-[10px] text-slate-300 block mt-1">
                            {bSubtitle}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 w-fit bg-[#1B57F2] text-white text-[10px] font-semibold px-3 py-1 rounded-full">
                        {bCtaLabel || "Ver catálogo"}
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                    <div className="col-span-5 bg-white flex items-center justify-center p-3">
                      <img
                        src={bImage || "/hero-iphone.jpg"}
                        alt="Vista previa"
                        className="w-4/5 h-auto object-contain mix-blend-multiply"
                      />
                    </div>
                  </div>
                ) : (
                  <img
                    src={bImage || "/promos/promo-tradein-horizontal.jpg"}
                    alt="Vista previa"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              {/* Subir / URL / Presets */}
              <div className="space-y-2.5">
                <input
                  ref={horizontalFileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUploadImage(e, "horizontal")}
                  className="hidden"
                />
                <input
                  ref={horizontalCameraRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handleUploadImage(e, "horizontal")}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isUploadingImage}
                    onClick={() => horizontalFileRef.current?.click()}
                    className="bg-zinc-900 hover:bg-black text-white text-xs font-semibold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingImage ? "Procesando..." : "Subir imagen"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isUploadingImage}
                    onClick={() => horizontalCameraRef.current?.click()}
                    className="bg-[#F4F4F6] hover:bg-zinc-200 text-zinc-900 text-xs font-semibold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Cámara</span>
                  </button>

                  {HORIZONTAL_ART_PRESETS.map((preset) => (
                    <button
                      key={preset.src}
                      type="button"
                      onClick={() => setBImage(preset.src)}
                      className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg border cursor-pointer ${
                        bImage === preset.src
                          ? "bg-blue-50 border-blue-300 text-blue-700"
                          : "bg-white border-black/[0.06] text-zinc-600 hover:text-black"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={bImage}
                  onChange={(e) => setBImage(e.target.value)}
                  placeholder="Ruta o URL de la imagen (/promos/... o https://...)"
                  className="w-full bg-[#FAF9F8] border border-black/[0.06] rounded-xl px-3.5 py-2 text-xs text-zinc-900 focus:outline-none focus:border-black/30"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                  Nombre o descripción (para admin y accesibilidad)
                </label>
                <input
                  type="text"
                  value={bLabel}
                  onChange={(e) => setBLabel(e.target.value)}
                  placeholder="Ej: Promo pantallas diciembre"
                  className="w-full bg-[#FAF9F8] border border-black/[0.06] rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none focus:border-black/30"
                />
              </div>

              {bMode === "flagship" && (
                <div className="p-4 rounded-2xl bg-[#FAF9F8] border border-black/[0.05] space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-semibold text-zinc-600 block mb-1">
                        Etiqueta superior
                      </label>
                      <input
                        type="text"
                        value={bEyebrow}
                        onChange={(e) => setBEyebrow(e.target.value)}
                        className="w-full bg-white border border-black/[0.06] rounded-xl px-3 py-2 text-xs text-zinc-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-zinc-600 block mb-1">
                        Texto del botón
                      </label>
                      <input
                        type="text"
                        value={bCtaLabel}
                        onChange={(e) => setBCtaLabel(e.target.value)}
                        className="w-full bg-white border border-black/[0.06] rounded-xl px-3 py-2 text-xs text-zinc-900 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-semibold text-zinc-600 block mb-1">
                        Título línea 1
                      </label>
                      <input
                        type="text"
                        value={bTitlePrefix}
                        onChange={(e) => setBTitlePrefix(e.target.value)}
                        className="w-full bg-white border border-black/[0.06] rounded-xl px-3 py-2 text-xs text-zinc-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-zinc-600 block mb-1">
                        Palabra destacada (cursiva)
                      </label>
                      <input
                        type="text"
                        value={bTitleAccent}
                        onChange={(e) => setBTitleAccent(e.target.value)}
                        className="w-full bg-white border border-black/[0.06] rounded-xl px-3 py-2 text-xs text-zinc-900 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-600 block mb-1">
                      Subtítulo
                    </label>
                    <input
                      type="text"
                      value={bSubtitle}
                      onChange={(e) => setBSubtitle(e.target.value)}
                      className="w-full bg-white border border-black/[0.06] rounded-xl px-3 py-2 text-xs text-zinc-900 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Destino al hacer clic */}
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                  Destino al tocar el banner
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {DESTINATION_PRESETS.map((dest) => (
                    <button
                      key={dest.href}
                      type="button"
                      onClick={() => setBLinkHref(dest.href)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                        bLinkHref === dest.href
                          ? "bg-zinc-900 text-white"
                          : "bg-[#F4F4F6] text-zinc-700 hover:bg-zinc-200"
                      }`}
                    >
                      {dest.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={bLinkHref}
                  onChange={(e) => setBLinkHref(e.target.value)}
                  placeholder="/catalogo o https://..."
                  className="w-full bg-[#FAF9F8] border border-black/[0.06] rounded-xl px-4 py-2 text-xs text-zinc-900 focus:outline-none focus:border-black/30"
                />
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={bEnabled}
                  onChange={(e) => setBEnabled(e.target.checked)}
                  className="w-4 h-4 rounded accent-zinc-900 cursor-pointer"
                />
                <span className="text-xs font-semibold text-zinc-700">
                  Mostrar este banner en el carrusel de portada
                </span>
              </label>

              <div className="pt-4 border-t border-black/[0.06] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsHorizontalModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-zinc-600 hover:text-black bg-zinc-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploadingImage}
                  className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-zinc-950 hover:bg-black transition-all shadow-md btn-tactile disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? "Guardando..." : "Guardar Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR PÓSTER VERTICAL 3:4 */}
      {isVerticalModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white w-full max-w-lg rounded-[2.2rem] shadow-2xl border border-black/[0.08] p-6 sm:p-8 my-8 animate-scaleIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-black/[0.06] mb-5">
              <div>
                <h3 className="font-semibold text-lg sm:text-xl text-zinc-900">
                  Editar Póster Vertical (3:4)
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Aparece junto al carrusel en escritorio y debajo del stock en móvil
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsVerticalModalOpen(false)}
                className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveVertical} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="w-36 aspect-[3/4] rounded-2xl overflow-hidden border border-black/[0.08] bg-[#FAF9F8] shrink-0">
                  <img
                    src={vImage || "/promos/promo-repairs-vertical.jpg"}
                    alt="Vista previa póster vertical"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 space-y-2.5 w-full">
                  <input
                    ref={verticalFileRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadImage(e, "vertical")}
                    className="hidden"
                  />
                  <input
                    ref={verticalCameraRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handleUploadImage(e, "vertical")}
                    className="hidden"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isUploadingImage}
                      onClick={() => verticalFileRef.current?.click()}
                      className="bg-zinc-900 hover:bg-black text-white text-xs font-semibold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{isUploadingImage ? "Procesando..." : "Cambiar imagen"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isUploadingImage}
                      onClick={() => verticalCameraRef.current?.click()}
                      className="bg-[#F4F4F6] hover:bg-zinc-200 text-zinc-900 text-xs font-semibold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Cámara</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    value={vImage}
                    onChange={(e) => setVImage(e.target.value)}
                    placeholder="/promos/promo-repairs-vertical.jpg o https://..."
                    className="w-full bg-[#FAF9F8] border border-black/[0.06] rounded-xl px-3.5 py-2 text-xs text-zinc-900 focus:outline-none focus:border-black/30"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                  Título descriptivo
                </label>
                <input
                  type="text"
                  value={vTitle}
                  onChange={(e) => setVTitle(e.target.value)}
                  className="w-full bg-[#FAF9F8] border border-black/[0.06] rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none focus:border-black/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                    Texto pie izquierdo
                  </label>
                  <input
                    type="text"
                    value={vCaptionLeft}
                    onChange={(e) => setVCaptionLeft(e.target.value)}
                    className="w-full bg-[#FAF9F8] border border-black/[0.06] rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none focus:border-black/30"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                    Texto enlace derecho
                  </label>
                  <input
                    type="text"
                    value={vCtaLabel}
                    onChange={(e) => setVCtaLabel(e.target.value)}
                    className="w-full bg-[#FAF9F8] border border-black/[0.06] rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none focus:border-black/30"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                  Destino al tocar el póster
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {DESTINATION_PRESETS.map((dest) => (
                    <button
                      key={dest.href}
                      type="button"
                      onClick={() => setVLinkHref(dest.href)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                        vLinkHref === dest.href
                          ? "bg-zinc-900 text-white"
                          : "bg-[#F4F4F6] text-zinc-700 hover:bg-zinc-200"
                      }`}
                    >
                      {dest.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={vLinkHref}
                  onChange={(e) => setVLinkHref(e.target.value)}
                  placeholder="/reparaciones o https://..."
                  className="w-full bg-[#FAF9F8] border border-black/[0.06] rounded-xl px-4 py-2 text-xs text-zinc-900 focus:outline-none focus:border-black/30"
                />
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={vEnabled}
                  onChange={(e) => setVEnabled(e.target.checked)}
                  className="w-4 h-4 rounded accent-zinc-900 cursor-pointer"
                />
                <span className="text-xs font-semibold text-zinc-700">
                  Mostrar póster vertical en la portada
                </span>
              </label>

              <div className="pt-4 border-t border-black/[0.06] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsVerticalModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-zinc-600 hover:text-black bg-zinc-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploadingImage}
                  className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-zinc-950 hover:bg-black transition-all shadow-md btn-tactile disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? "Guardando..." : "Guardar Póster"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
