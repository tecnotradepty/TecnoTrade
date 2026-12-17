export type BannerMode = "flagship" | "image";

export interface HorizontalPromoBanner {
  id: string;
  mode: BannerMode;
  label: string;
  image: string;
  linkHref: string;
  enabled: boolean;
  eyebrow?: string;
  titlePrefix?: string;
  titleAccent?: string;
  subtitle?: string;
  ctaLabel?: string;
}

export interface VerticalPromoPoster {
  enabled: boolean;
  title: string;
  captionLeft: string;
  ctaLabel: string;
  image: string;
  linkHref: string;
}

export interface PromoConfig {
  horizontalBanners: HorizontalPromoBanner[];
  verticalPoster: VerticalPromoPoster;
  updatedAt?: string;
}

export const DEFAULT_PROMO_CONFIG: PromoConfig = {
  horizontalBanners: [
    {
      id: "banner-flagship-equipos",
      mode: "flagship",
      label: "Equipos certificados",
      image: "/hero-iphone.jpg",
      linkHref: "/catalogo",
      enabled: true,
      eyebrow: "TecnoTrade PTY",
      titlePrefix: "Equipos",
      titleAccent: "certificados.",
      subtitle: "iPhone, Android y accesorios",
      ctaLabel: "Ver catálogo",
    },
    {
      id: "banner-tradein-horizontal",
      mode: "image",
      label: "¿Un iPhone en No Disponible? Nosotros los compramos",
      image: "/promos/promo-tradein-horizontal.jpg",
      linkHref: "/vender",
      enabled: true,
    },
    {
      id: "banner-repairs-horizontal",
      mode: "image",
      label: "Pantallas originales de iPhone y tapas traseras en TecnoTrade",
      image: "/promos/promo-repairs-horizontal.jpg",
      linkHref: "/reparaciones",
      enabled: true,
    },
  ],
  verticalPoster: {
    enabled: true,
    title: "Deja de buscar reparaciones de mala calidad — Cotiza en TecnoTrade",
    captionLeft: "Taller especializado",
    ctaLabel: "Ir al cotizador",
    image: "/promos/promo-repairs-vertical.jpg",
    linkHref: "/reparaciones",
  },
};

export function sanitizePromoHref(raw: unknown, fallback = "/catalogo"): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // URL inválida: usar fallback seguro
  }
  return fallback;
}

export function normalizePromoConfig(input: unknown): PromoConfig {
  const fallback = DEFAULT_PROMO_CONFIG;
  if (!input || typeof input !== "object") {
    return {
      horizontalBanners: fallback.horizontalBanners.map((b) => ({ ...b })),
      verticalPoster: { ...fallback.verticalPoster },
    };
  }

  const raw = input as Partial<PromoConfig>;

  const rawHorizontals = Array.isArray(raw.horizontalBanners)
    ? raw.horizontalBanners
    : fallback.horizontalBanners;

  const horizontalBanners: HorizontalPromoBanner[] = rawHorizontals
    .filter((item): item is HorizontalPromoBanner => Boolean(item && typeof item === "object"))
    .map((item, idx) => {
      const mode: BannerMode = item.mode === "flagship" ? "flagship" : "image";
      return {
        id:
          typeof item.id === "string" && item.id.trim()
            ? item.id.trim()
            : `banner-${Date.now()}-${idx}`,
        mode,
        label:
          typeof item.label === "string" && item.label.trim()
            ? item.label.trim()
            : `Banner ${idx + 1}`,
        image:
          typeof item.image === "string" && item.image.trim()
            ? item.image.trim()
            : mode === "flagship"
              ? "/hero-iphone.jpg"
              : "/promos/promo-tradein-horizontal.jpg",
        linkHref: sanitizePromoHref(item.linkHref, "/catalogo"),
        enabled: item.enabled !== false,
        eyebrow:
          typeof item.eyebrow === "string" ? item.eyebrow.trim() : undefined,
        titlePrefix:
          typeof item.titlePrefix === "string" ? item.titlePrefix.trim() : undefined,
        titleAccent:
          typeof item.titleAccent === "string" ? item.titleAccent.trim() : undefined,
        subtitle:
          typeof item.subtitle === "string" ? item.subtitle.trim() : undefined,
        ctaLabel:
          typeof item.ctaLabel === "string" ? item.ctaLabel.trim() : undefined,
      };
    });

  const vp = (raw.verticalPoster && typeof raw.verticalPoster === "object"
    ? raw.verticalPoster
    : fallback.verticalPoster) as Partial<VerticalPromoPoster>;

  const verticalPoster: VerticalPromoPoster = {
    enabled: vp.enabled !== false,
    title:
      typeof vp.title === "string" && vp.title.trim()
        ? vp.title.trim()
        : fallback.verticalPoster.title,
    captionLeft:
      typeof vp.captionLeft === "string" && vp.captionLeft.trim()
        ? vp.captionLeft.trim()
        : fallback.verticalPoster.captionLeft,
    ctaLabel:
      typeof vp.ctaLabel === "string" && vp.ctaLabel.trim()
        ? vp.ctaLabel.trim()
        : fallback.verticalPoster.ctaLabel,
    image:
      typeof vp.image === "string" && vp.image.trim()
        ? vp.image.trim()
        : fallback.verticalPoster.image,
    linkHref: sanitizePromoHref(vp.linkHref, fallback.verticalPoster.linkHref),
  };

  return {
    horizontalBanners,
    verticalPoster,
    updatedAt:
      typeof raw.updatedAt === "string" ? raw.updatedAt : new Date().toISOString(),
  };
}
