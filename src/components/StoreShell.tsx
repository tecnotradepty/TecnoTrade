"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { CartProvider, useCart } from "@/components/CartContext";
import { InstagramIcon } from "@/components/BrandIcons";
import {
  GOOGLE_MAPS_URL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  STORE_ADDRESS,
  STORE_HOURS,
  buildWhatsAppUrl,
  openWhatsAppConsult,
} from "@/lib/constants";

const PRIMARY_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/reparaciones", label: "Reparaciones" },
];

const BUBBLE_DISMISSED_KEY = "tecnotrade_tradein_bubble_dismissed";

function HeaderSearchForm({
  className = "",
}: {
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = pathname === "/catalogo" ? searchParams.get("q") || "" : "";
  const [localQuery, setLocalQuery] = useState(urlQuery);
  const [isFocused, setIsFocused] = useState(false);

  const displayQuery = pathname === "/catalogo" && !isFocused ? urlQuery : localQuery;

  const navigateWithQuery = (nextQuery: string, replace = false) => {
    const params = new URLSearchParams(
      pathname === "/catalogo" ? searchParams.toString() : ""
    );
    const trimmed = nextQuery.trim();
    if (trimmed) {
      params.set("q", trimmed);
    } else {
      params.delete("q");
    }
    const qs = params.toString();
    const target = qs ? `/catalogo?${qs}` : "/catalogo";
    if (replace) {
      router.replace(target, { scroll: false });
    } else {
      router.push(target);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigateWithQuery(displayQuery, pathname === "/catalogo");
  };

  const handleChange = (value: string) => {
    setLocalQuery(value);
    if (pathname === "/catalogo") {
      navigateWithQuery(value, true);
    }
  };

  const handleClear = () => {
    setLocalQuery("");
    if (pathname === "/catalogo") {
      navigateWithQuery("", true);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`flex items-center gap-2 bg-[#F1F3F5] border border-transparent focus-within:bg-white focus-within:border-[#1B57F2] focus-within:ring-2 focus-within:ring-[#1B57F2]/15 rounded-full pl-3.5 pr-1 py-1 transition-all ${className}`}
    >
      <input
        type="search"
        value={displayQuery}
        onFocus={() => {
          setLocalQuery(urlQuery);
          setIsFocused(true);
        }}
        onBlur={() => setIsFocused(false)}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Buscar iPhone, Samsung, covers, accesorios..."
        aria-label="Buscar en el catálogo"
        className="w-full bg-transparent text-xs sm:text-sm text-[#14171F] focus:outline-none placeholder:text-slate-500 [&::-webkit-search-cancel-button]:hidden"
      />
      {displayQuery && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Limpiar búsqueda"
          className="text-slate-400 hover:text-[#14171F] p-1 cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
      <button
        type="submit"
        aria-label="Buscar"
        className="w-7.5 h-7.5 sm:w-8 sm:h-8 rounded-full bg-[#1B57F2] hover:bg-[#154BE0] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
      >
        <Search className="w-3.5 h-3.5" />
      </button>
    </form>
  );
}

function StoreHeader() {
  const pathname = usePathname();
  const { setIsCartOpen, totalCartCount } = useCart();

  const isPrimaryActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80">
      {/* Barra superior informativa (solo desktop, datos reales) */}
      <div className="hidden sm:block bg-[#111827] text-slate-300 text-[11px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
          <p className="truncate">
            {STORE_ADDRESS} · {STORE_HOURS} · Envíos a todo Panamá
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <InstagramIcon className="w-3 h-3" />
              <span>{INSTAGRAM_HANDLE}</span>
            </a>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <MapPin className="w-3 h-3" />
              <span>Cómo llegar</span>
            </a>
          </div>
        </div>
      </div>

      {/* Fila principal: Logo + Buscador + Pedido */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center gap-3 sm:gap-5">
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <div className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl overflow-hidden bg-white border border-slate-200/90 flex items-center justify-center p-0.5">
            <img
              src="/logo.jpg"
              alt="TecnoTrade"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#111827]">
            TecnoTrade
          </span>
        </Link>

        {/* Buscador global (Desktop) */}
        <div className="hidden md:block flex-1 max-w-2xl">
          <HeaderSearchForm key={pathname} />
        </div>

        {/* Acciones derecha */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          <a
            href={GOOGLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Cómo llegar a TecnoTrade"
            className="sm:hidden inline-flex items-center justify-center w-9 h-9 text-slate-600 hover:text-[#111827] hover:bg-slate-100 rounded-full transition-colors"
          >
            <MapPin className="w-4 h-4 text-[#1B57F2]" />
          </a>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-1.5 bg-[#111827] hover:bg-slate-800 text-white text-xs font-semibold px-3.5 sm:px-4 py-2 rounded-full transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
            <span>Pedido</span>
            {totalCartCount > 0 && (
              <span className="bg-[#1B57F2] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-4.5 text-center leading-none">
                {totalCartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Buscador global (Móvil) */}
      <div className="md:hidden px-3 pb-2.5">
        <HeaderSearchForm key={`m:${pathname}`} />
      </div>

      {/* Franja fina de secciones (Inicio, Catálogo, Reparaciones) */}
      <nav
        aria-label="Secciones principales"
        className="border-t border-slate-100 bg-white"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-10 flex items-center gap-6 sm:gap-8 text-xs sm:text-[13px]">
          {PRIMARY_LINKS.map((link) => {
            const active = isPrimaryActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative h-full inline-flex items-center whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? "text-[#1B57F2] font-semibold"
                    : "text-[#111827] hover:text-[#1B57F2] font-medium"
                }`}
              >
                <span>{link.label}</span>
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#1B57F2]" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

function StoreHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80">
      <div className="hidden sm:block bg-[#111827] h-8" />
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
        <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#111827]">
          TecnoTrade
        </span>
      </div>
      <div className="border-t border-slate-100 h-10" />
    </header>
  );
}

function StoreFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    addedItemNotification,
    removeFromCart,
    updateQuantity,
    totalCartPrice,
    totalCartCount,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [chatBubbleStep, setChatBubbleStep] = useState<
    "hidden" | "typing" | "message" | "dismissed"
  >("hidden");

  const isSellPage = pathname === "/vender";

  useEffect(() => {
    if (isSellPage) return;

    try {
      if (window.sessionStorage.getItem(BUBBLE_DISMISSED_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const timerTyping = setTimeout(() => {
      setChatBubbleStep((prev) => (prev === "hidden" ? "typing" : prev));
    }, 1200);

    const timerMessage = setTimeout(() => {
      setChatBubbleStep((prev) => (prev === "typing" ? "message" : prev));
    }, 2400);

    return () => {
      clearTimeout(timerTyping);
      clearTimeout(timerMessage);
    };
  }, [isSellPage]);

  useEffect(() => {
    if (!isCartOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCartOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen, setIsCartOpen]);

  const dismissBubble = () => {
    setChatBubbleStep("dismissed");
    try {
      window.sessionStorage.setItem(BUBBLE_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  const handleCheckoutWhatsApp = () => {
    if (cart.length === 0) return;

    const lines = [
      "*Pedido TecnoTrade*",
      ...cart.map(
        (item) =>
          `• ${item.quantity}× ${item.title}${
            item.subtitle ? ` (${item.subtitle})` : ""
          } — $${(item.price * item.quantity).toFixed(2)}`
      ),
      `*Total: $${totalCartPrice.toFixed(2)}*`,
    ];

    if (customerName.trim()) {
      lines.push(`Cliente: ${customerName.trim()}`);
    }
    if (customerNote.trim()) {
      lines.push(`Nota: ${customerNote.trim()}`);
    }

    window.open(buildWhatsAppUrl(lines.join("\n")), "_blank");
  };

  const handleGoToSell = () => {
    dismissBubble();
    router.push("/vender");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F8] text-[#14171F] font-sans selection:bg-[#1B57F2] selection:text-white">
      <Suspense fallback={<StoreHeaderFallback />}>
        <StoreHeader />
      </Suspense>

      {/* AVISO FLOTANTE DE ELEMENTO AÑADIDO */}
      {addedItemNotification && (
        <div className="fixed top-36 md:top-36 right-4 sm:right-6 z-50 bg-[#111827] text-white px-4 py-3 rounded-2xl shadow-lg flex items-center gap-3 animate-slideDown max-w-[calc(100vw-2rem)]">
          <div className="w-7 h-7 rounded-full bg-[#1B57F2] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4 text-white" />
          </div>
          <div className="text-xs min-w-0">
            <p className="font-semibold text-white truncate">{addedItemNotification}</p>
            <p className="text-slate-300 text-[11px]">Añadido al pedido</p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="text-xs text-white font-semibold underline ml-1 shrink-0 cursor-pointer"
          >
            Ver
          </button>
        </div>
      )}

      {/* CONTENIDO */}
      <main className="flex-1 w-full pb-10 sm:pb-14">{children}</main>

      {/* PIE DE PÁGINA LIMPIO */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:pr-20 pt-7 pb-24 sm:pb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <p className="font-bold text-[#111827]">TecnoTrade PTY</p>
            <p className="mt-0.5">
              {STORE_ADDRESS} · {STORE_HOURS}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/catalogo" className="hover:text-[#111827] transition-colors">
              Catálogo
            </Link>
            <Link href="/reparaciones" className="hover:text-[#111827] transition-colors">
              Reparaciones
            </Link>
            <Link href="/vender" className="hover:text-[#111827] transition-colors">
              Vende tu equipo
            </Link>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-700 hover:text-[#1B57F2] font-medium inline-flex items-center gap-1 transition-colors"
            >
              <span>Instagram {INSTAGRAM_HANDLE}</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
            <Link
              href="/admin"
              className="text-slate-500 hover:text-[#111827] inline-flex items-center gap-1 transition-colors"
            >
              <Settings className="w-3 h-3" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </footer>

      {/* DRAWER DEL CARRITO (OPACO DESDE EL INICIO) */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Resumen del pedido"
        >
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-xs animate-backdropFade"
            onClick={() => setIsCartOpen(false)}
          />
          <div
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-5 sm:p-7 animate-slideLeft"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
              <div>
                <h3 className="font-bold text-lg text-[#14171F]">Resumen del Pedido</h3>
                <span className="text-xs text-slate-500">
                  {totalCartCount}{" "}
                  {totalCartCount === 1 ? "ítem seleccionado" : "ítems seleccionados"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Cerrar pedido"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 hover:text-[#14171F] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-24 text-slate-400">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 mx-auto mb-3.5 flex items-center justify-center">
                    <ShoppingCart className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-sm font-semibold text-[#14171F]">
                    Tu pedido está vacío
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    Agrega artículos del catálogo o reparaciones para enviar tu resumen por WhatsApp.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[#F8F9FB] border border-slate-200/80 flex items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#14171F] truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                      <p className="text-xs font-bold text-[#1B57F2] mt-1">
                        ${(item.price * item.quantity).toFixed(2)} USD
                      </p>
                    </div>

                    <div className="flex items-center gap-1 bg-white border border-slate-200 px-1.5 py-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label="Disminuir cantidad"
                        className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-[#14171F] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-semibold px-1">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label="Aumentar cantidad"
                        className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-[#14171F] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-4 border-t border-slate-200/80 space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1">
                    Nombre o Tienda (opcional)
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej: Carlos / Tienda Aliada"
                    className="w-full bg-[#F1F3F5] border border-transparent focus:bg-white focus:border-slate-300 focus:ring-2 focus:ring-[#1B57F2]/20 px-3.5 py-2.5 rounded-xl text-xs text-[#14171F] focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1">
                    Notas del pedido (opcional)
                  </label>
                  <input
                    type="text"
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Ej: Para entrega hoy / Color del repuesto"
                    className="w-full bg-[#F1F3F5] border border-transparent focus:bg-white focus:border-slate-300 focus:ring-2 focus:ring-[#1B57F2]/20 px-3.5 py-2.5 rounded-xl text-xs text-[#14171F] focus:outline-none transition-all"
                  />
                </div>

                <div className="pt-1 flex items-baseline justify-between">
                  <span className="text-xs text-slate-600 font-medium">Total estimado</span>
                  <span className="text-2xl font-bold text-[#14171F] tracking-tight">
                    ${totalCartPrice.toFixed(2)} USD
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckoutWhatsApp}
                  className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold py-3 rounded-full text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>Enviar Pedido a WhatsApp</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BOTÓN FLOTANTE DEL CARRITO */}
      {totalCartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-5 left-4 sm:left-1/2 sm:-translate-x-1/2 z-40 animate-slideUp">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="bg-[#111827] hover:bg-slate-800 text-white rounded-full px-4.5 sm:px-5.5 py-3 shadow-lg shadow-black/15 flex items-center gap-2.5 transition-colors cursor-pointer group"
          >
            <ShoppingCart className="w-4 h-4 text-white shrink-0" />
            <span className="text-xs font-semibold">Ver Pedido ({totalCartCount})</span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-bold text-[#7FA6FF]">
              ${totalCartPrice.toFixed(2)}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      )}

      {/* WIDGET FLOTANTE DE WHATSAPP */}
      {!isCartOpen && (
        <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end gap-2">
          {!isSellPage &&
            (chatBubbleStep === "typing" || chatBubbleStep === "message") && (
              <div className="animate-chatPop relative bg-[#075E54] text-white rounded-2xl rounded-br-sm p-3.5 pr-8 max-w-[235px] text-left shadow-lg shadow-black/20">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismissBubble();
                  }}
                  aria-label="Cerrar mensaje"
                  className="absolute top-2 right-2 text-white/70 hover:text-white p-0.5 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                {chatBubbleStep === "typing" ? (
                  <div className="flex items-center gap-1.5 py-1 px-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-white typing-dot" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white typing-dot" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white typing-dot" />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleGoToSell}
                    className="text-left cursor-pointer group"
                  >
                    <span className="text-[10px] font-semibold text-white/75 uppercase tracking-wider block mb-0.5">
                      Trade-In
                    </span>
                    <p className="text-xs font-medium text-white leading-snug">
                      También compramos tu teléfono.
                    </p>
                    <span className="text-[11px] text-white font-semibold mt-1.5 inline-flex items-center gap-1 group-hover:underline">
                      <span>Cotizar equipo</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </button>
                )}
              </div>
            )}

          <button
            type="button"
            onClick={() => openWhatsAppConsult()}
            title="Escribir por WhatsApp"
            aria-label="Escribir por WhatsApp"
            className="w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-lg shadow-black/15 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <MessageCircle className="w-5.5 h-5.5 fill-current" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <StoreFrame>{children}</StoreFrame>
    </CartProvider>
  );
}
