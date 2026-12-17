"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Headphones,
  LayoutGrid,
  MapPin,
  Shield,
  ShieldCheck,
  Smartphone,
  Truck,
  Wrench,
  BadgeDollarSign,
} from "lucide-react";
import MarketplaceGrid from "@/components/MarketplaceGrid";
import { AppleIcon, InstagramIcon } from "@/components/BrandIcons";
import { InventoryProduct } from "@/types/inventory";
import {
  DEFAULT_PROMO_CONFIG,
  PromoConfig,
  VerticalPromoPoster,
  sanitizePromoHref,
} from "@/types/promos";
import {
  GOOGLE_MAPS_URL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
} from "@/lib/constants";

const FEATURED_LIMIT = 10;
const AUTOPLAY_MS = 6000;

const CATEGORY_TILES = [
  { label: "Todo", href: "/catalogo", kind: "all" as const },
  { label: "iPhone", href: "/catalogo?categoria=iPhone", kind: "apple" as const },
  { label: "Samsung", href: "/catalogo?categoria=Samsung", kind: "phone" as const },
  { label: "Xiaomi", href: "/catalogo?categoria=Xiaomi", kind: "phone" as const },
  { label: "Honor", href: "/catalogo?categoria=Honor", kind: "phone" as const },
  { label: "Pixel", href: "/catalogo?categoria=Pixel", kind: "phone" as const },
  {
    label: "Covers",
    href: `/catalogo?categoria=${encodeURIComponent("Covers & Fundas")}`,
    kind: "cover" as const,
  },
  { label: "Accesorios", href: "/catalogo?categoria=Accesorios", kind: "accessory" as const },
];

function CategoryIcon({ kind }: { kind: (typeof CATEGORY_TILES)[number]["kind"] }) {
  switch (kind) {
    case "all":
      return <LayoutGrid className="w-5 h-5" />;
    case "apple":
      return <AppleIcon className="w-5 h-5" />;
    case "cover":
      return <Shield className="w-5 h-5" />;
    case "accessory":
      return <Headphones className="w-5 h-5" />;
    default:
      return <Smartphone className="w-5 h-5" />;
  }
}

function SmartPromoLink({
  href,
  className,
  ariaLabel,
  children,
}: {
  href: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}) {
  const safeHref = sanitizePromoHref(href, "/catalogo");
  if (safeHref.startsWith("http://") || safeHref.startsWith("https://")) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={safeHref} aria-label={ariaLabel} className={className}>
      {children}
    </Link>
  );
}

function VerticalRepairPoster({
  poster,
  className = "",
}: {
  poster: VerticalPromoPoster;
  className?: string;
}) {
  return (
    <div className={className}>
      <SmartPromoLink
        href={poster.linkHref}
        ariaLabel={poster.title}
        className="group block aspect-[3/4] w-full rounded-2xl overflow-hidden border border-slate-200/90 bg-white relative"
      >
        <img
          src={poster.image}
          alt={poster.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
      </SmartPromoLink>

      <div className="mt-2 min-h-7 px-1 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-500 truncate">{poster.captionLeft}</span>
        <SmartPromoLink
          href={poster.linkHref}
          className="font-semibold text-[#1B57F2] hover:underline inline-flex items-center gap-1 shrink-0"
        >
          <span>{poster.ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </SmartPromoLink>
      </div>
    </div>
  );
}

export default function HomeView() {
  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [promoConfig, setPromoConfig] = useState<PromoConfig>(DEFAULT_PROMO_CONFIG);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/products", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setProducts(data);
        }
      })
      .catch((err) => console.error("Error al cargar portada:", err))
      .finally(() => {
        if (active) setIsLoading(false);
      });

    fetch("/api/promos", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PromoConfig | null) => {
        if (active && data && Array.isArray(data.horizontalBanners)) {
          setPromoConfig(data);
        }
      })
      .catch((err) => console.error("Error al cargar banners:", err));

    return () => {
      active = false;
    };
  }, []);

  const enabledBanners = promoConfig.horizontalBanners.filter((b) => b.enabled);
  const activeBanners =
    enabledBanners.length > 0
      ? enabledBanners
      : promoConfig.horizontalBanners.slice(0, 1);
  const slideCount = activeBanners.length;
  const safeSlide = slideCount > 0 ? activeSlide % slideCount : 0;
  const hasFlagshipSlide = activeBanners.some((b) => b.mode === "flagship");
  const showVerticalPoster = promoConfig.verticalPoster.enabled;

  useEffect(() => {
    if (isPaused || slideCount <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slideCount);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [isPaused, slideCount]);

  const handlePrevSlide = () => {
    if (slideCount <= 1) return;
    setActiveSlide((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleNextSlide = () => {
    if (slideCount <= 1) return;
    setActiveSlide((prev) => (prev + 1) % slideCount);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsPaused(false);
    if (touchStartXRef.current === null || slideCount <= 1) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX === undefined) return;
    const deltaX = touchStartXRef.current - endX;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 40) {
      if (deltaX > 0) {
        handleNextSlide();
      } else {
        handlePrevSlide();
      }
    }
  };

  const featuredProducts = products.slice(0, FEATURED_LIMIT);

  return (
    <div className="max-w-7xl mx-auto px-2.5 sm:px-6 pt-3 sm:pt-5 space-y-4 sm:space-y-6">
      {!hasFlagshipSlide && (
        <h1 className="sr-only">TecnoTrade PTY — Equipos certificados y taller</h1>
      )}

      {/* BENTO PUBLICITARIO HÍBRIDO (CARRUSEL 16:9 CON PUNTITOS + PÓSTER VERTICAL 3:4) */}
      <section
        className={`grid grid-cols-1 gap-3 sm:gap-4 items-start ${
          showVerticalPoster
            ? "lg:grid-cols-[64fr_27fr]"
            : "max-w-5xl mx-auto"
        }`}
      >
        {/* Carrusel horizontal 16:9 */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="min-w-0"
        >
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-slate-200/90 bg-white group"
          >
            <div
              style={{ transform: `translateX(-${safeSlide * 100}%)` }}
              className="flex h-full transition-transform duration-500 ease-out"
            >
              {activeBanners.map((banner) => {
                if (banner.mode === "flagship") {
                  return (
                    <SmartPromoLink
                      key={banner.id}
                      href={banner.linkHref}
                      ariaLabel={banner.label}
                      className="w-full h-full shrink-0 grid grid-cols-12 bg-white"
                    >
                      <div className="col-span-7 bg-[#111827] p-4 sm:p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-[#1B57F2]/30 blur-3xl"
                        />

                        <span className="relative z-10 text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#7FA6FF]">
                          {banner.eyebrow || "TecnoTrade PTY"}
                        </span>

                        <div className="relative z-10 my-1">
                          <h1 className="text-xl sm:text-4xl lg:text-[48px] font-bold tracking-tight text-white leading-[1.03]">
                            {banner.titlePrefix || "Equipos"}
                            {banner.titleAccent && (
                              <>
                                <br />
                                <span className="font-corporate-cursive font-semibold text-2xl sm:text-5xl lg:text-[62px] text-[#7FA6FF] inline-block leading-[0.95]">
                                  {banner.titleAccent}
                                </span>
                              </>
                            )}
                          </h1>
                          {banner.subtitle && (
                            <p className="text-[11px] sm:text-sm lg:text-base text-slate-300 mt-1 sm:mt-2.5 font-medium">
                              {banner.subtitle}
                            </p>
                          )}
                        </div>

                        <span className="relative z-10 inline-flex items-center gap-1.5 w-fit bg-[#1B57F2] hover:bg-[#154BE0] text-white text-[11px] sm:text-sm font-semibold px-3.5 sm:px-5 py-1.5 sm:py-2.5 rounded-full transition-colors">
                          <span>{banner.ctaLabel || "Ver catálogo"}</span>
                          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </span>
                      </div>

                      <div className="col-span-5 bg-white relative flex items-center justify-center overflow-hidden p-2 sm:p-5">
                        <img
                          src={banner.image || "/hero-iphone.jpg"}
                          alt={banner.label}
                          className="w-[105%] max-w-none sm:w-[88%] lg:w-[82%] h-auto object-contain mix-blend-multiply brightness-[1.05] contrast-[1.06] [mask-image:radial-gradient(ellipse_at_center,black_70%,transparent_98%)]"
                        />
                      </div>
                    </SmartPromoLink>
                  );
                }

                return (
                  <SmartPromoLink
                    key={banner.id}
                    href={banner.linkHref}
                    ariaLabel={banner.label}
                    className="w-full h-full shrink-0 block"
                  >
                    <img
                      src={banner.image}
                      alt={banner.label}
                      className="w-full h-full object-cover"
                    />
                  </SmartPromoLink>
                );
              })}
            </div>

            {slideCount > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="Banner anterior"
                  className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white items-center justify-center backdrop-blur-xs opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                >
                  <ChevronLeft className="w-4.5 h-4.5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="Siguiente banner"
                  className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white items-center justify-center backdrop-blur-xs opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                >
                  <ChevronRight className="w-4.5 h-4.5" />
                </button>
              </>
            )}
          </div>

          {/* Puntitos de navegación debajo del carrusel (sin cubrir los banners) */}
          {slideCount > 1 && (
            <div
              role="tablist"
              aria-label="Navegar entre banners"
              className="mt-2 min-h-7 flex items-center justify-center gap-0.5"
            >
              {activeBanners.map((banner, idx) => {
                const isActive = idx === safeSlide;
                return (
                  <button
                    key={banner.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Ir al banner ${idx + 1}: ${banner.label}`}
                    onClick={() => setActiveSlide(idx)}
                    className="p-1.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B57F2] cursor-pointer"
                  >
                    <span
                      className={`block h-2 rounded-full transition-all duration-300 ${
                        isActive
                          ? "w-6 bg-[#1B57F2]"
                          : "w-2 bg-slate-300 hover:bg-slate-400"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Póster vertical 3:4 en Desktop */}
        {showVerticalPoster && (
          <VerticalRepairPoster
            poster={promoConfig.verticalPoster}
            className="hidden lg:block min-w-0"
          />
        )}
      </section>

      {/* ACCESOS DIRECTOS PRINCIPALES: CATÁLOGO, REPARAR Y VENDE TU EQUIPO */}
      <section aria-label="Servicios principales">
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <Link
            href="/catalogo"
            className="group bg-white border border-slate-200/90 hover:border-[#1B57F2]/50 rounded-xl sm:rounded-2xl p-2.5 sm:px-4 sm:py-3.5 flex flex-col sm:flex-row items-center sm:justify-between gap-1.5 sm:gap-3 text-center sm:text-left transition-colors"
          >
            <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#111827] text-white flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 leading-tight">
                <span className="text-[11px] sm:text-sm font-bold text-[#111827] block truncate">
                  Catálogo
                </span>
                <span className="hidden sm:block text-[11px] text-slate-500 truncate">
                  Equipos y accesorios
                </span>
              </div>
            </div>
            <ArrowRight className="hidden sm:block w-4 h-4 text-slate-400 group-hover:text-[#1B57F2] group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>

          <Link
            href="/reparaciones"
            className="group bg-white border border-slate-200/90 hover:border-[#1B57F2]/50 rounded-xl sm:rounded-2xl p-2.5 sm:px-4 sm:py-3.5 flex flex-col sm:flex-row items-center sm:justify-between gap-1.5 sm:gap-3 text-center sm:text-left transition-colors"
          >
            <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#EEF4FF] text-[#1B57F2] flex items-center justify-center shrink-0">
                <Wrench className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 leading-tight">
                <span className="text-[11px] sm:text-sm font-bold text-[#111827] block truncate">
                  Reparar
                </span>
                <span className="hidden sm:block text-[11px] text-slate-500 truncate">
                  Cotizar taller
                </span>
              </div>
            </div>
            <ArrowRight className="hidden sm:block w-4 h-4 text-slate-400 group-hover:text-[#1B57F2] group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>

          <Link
            href="/vender"
            className="group bg-white border border-slate-200/90 hover:border-emerald-600/50 rounded-xl sm:rounded-2xl p-2.5 sm:px-4 sm:py-3.5 flex flex-col sm:flex-row items-center sm:justify-between gap-1.5 sm:gap-3 text-center sm:text-left transition-colors"
          >
            <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <BadgeDollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 leading-tight">
                <span className="text-[11px] sm:text-sm font-bold text-[#111827] block truncate">
                  Vende tu equipo
                </span>
                <span className="hidden sm:block text-[11px] text-slate-500 truncate">
                  Pago directo o abono
                </span>
              </div>
            </div>
            <ArrowRight className="hidden sm:block w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>
        </div>
      </section>

      {/* ACCESO RÁPIDO POR CATEGORÍA */}
      <section aria-label="Categorías">
        <div className="flex sm:grid sm:grid-cols-8 gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORY_TILES.map((tile) => (
            <Link
              key={tile.label}
              href={tile.href}
              className="group min-w-[78px] sm:min-w-0 bg-white border border-slate-200/80 hover:border-[#1B57F2]/50 rounded-xl py-2.5 sm:py-3 px-2 flex flex-col items-center justify-center gap-1.5 text-slate-700 hover:text-[#1B57F2] transition-colors shrink-0"
            >
              <CategoryIcon kind={tile.kind} />
              <span className="text-[11px] sm:text-xs font-semibold text-[#111827] group-hover:text-[#1B57F2] whitespace-nowrap">
                {tile.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* VITRINA DE INVENTARIO REAL (FOTO + TÍTULO) */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-5">
        <div className="mb-3 sm:mb-4 flex items-center justify-between gap-3 px-0.5">
          <div className="flex items-baseline gap-2">
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#111827]">
              Disponibles ahora
            </h2>
            {!isLoading && products.length > 0 && (
              <span className="text-xs text-slate-400 font-medium">
                {products.length}
              </span>
            )}
          </div>

          <Link
            href="/catalogo"
            className="text-xs sm:text-sm font-semibold text-[#1B57F2] hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>Ver todo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <MarketplaceGrid
          products={featuredProducts}
          isLoading={isLoading}
          skeletonCount={10}
          compactEmpty
          columnsClassName="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          emptyTitle="Sin artículos publicados en línea por ahora"
          emptyDescription="Consulta el stock disponible hoy por WhatsApp."
          emptyActionLabel="Escribir por WhatsApp"
        />
      </section>

      {/* Póster vertical 3:4 en móvil/tablet debajo de inventario */}
      {showVerticalPoster && (
        <section className="lg:hidden">
          <VerticalRepairPoster
            poster={promoConfig.verticalPoster}
            className="max-w-sm mx-auto"
          />
        </section>
      )}

      {/* FRANJA COMPACTA DE CONFIANZA Y REDES */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        <div className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-3 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1B57F2] shrink-0" />
          <div className="leading-tight min-w-0">
            <p className="text-xs font-bold text-[#111827] truncate">Equipos verificados</p>
            <p className="text-[11px] text-slate-500 truncate">Revisados en taller</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-3 flex items-center gap-3">
          <Truck className="w-5 h-5 text-[#1B57F2] shrink-0" />
          <div className="leading-tight min-w-0">
            <p className="text-xs font-bold text-[#111827] truncate">Envíos</p>
            <p className="text-[11px] text-slate-500 truncate">A todo Panamá</p>
          </div>
        </div>

        <a
          href={GOOGLE_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-xl px-3.5 py-3 flex items-center gap-3 transition-colors"
        >
          <MapPin className="w-5 h-5 text-[#1B57F2] shrink-0" />
          <div className="leading-tight min-w-0">
            <p className="text-xs font-bold text-[#111827] truncate">Mobile Hub Pty</p>
            <p className="text-[11px] text-slate-500 truncate">Calle Ricardo Arias 5</p>
          </div>
        </a>

        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-xl px-3.5 py-3 flex items-center gap-3 transition-colors"
        >
          <InstagramIcon className="w-5 h-5 text-[#111827] shrink-0" />
          <div className="leading-tight min-w-0">
            <p className="text-xs font-bold text-[#111827] truncate">{INSTAGRAM_HANDLE}</p>
            <p className="text-[11px] text-slate-500 truncate">Seguir en Instagram</p>
          </div>
        </a>
      </section>
    </div>
  );
}
