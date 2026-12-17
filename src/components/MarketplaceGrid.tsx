"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import ProductDetailModal from "@/components/ProductDetailModal";
import { useCart } from "@/components/CartContext";
import { InventoryProduct, getProductImages } from "@/types/inventory";
import { WHATSAPP_NUMBER, openWhatsAppConsult } from "@/lib/constants";

interface MarketplaceGridProps {
  products: InventoryProduct[];
  isLoading?: boolean;
  skeletonCount?: number;
  columnsClassName?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  compactEmpty?: boolean;
}

export default function MarketplaceGrid({
  products,
  isLoading = false,
  skeletonCount = 8,
  columnsClassName = "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5",
  emptyTitle = "No hay artículos publicados por el momento",
  emptyDescription = "Escríbenos por WhatsApp para consultar disponibilidad actual.",
  emptyActionLabel = "Consultar por WhatsApp",
  onEmptyAction,
  compactEmpty = false,
}: MarketplaceGridProps) {
  const [selectedProduct, setSelectedProduct] = useState<InventoryProduct | null>(null);
  const { addToCart } = useCart();

  if (isLoading) {
    return (
      <div className={`grid ${columnsClassName} gap-x-2 gap-y-4 sm:gap-x-3 sm:gap-y-6`}>
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <div key={idx} className="animate-pulse">
            <div className="aspect-square w-full rounded-lg bg-slate-200/75" />
            <div className="mt-2 h-3.5 w-4/5 rounded bg-slate-200/75" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div
        className={`bg-[#F8F9FB] border border-slate-200/80 rounded-xl px-5 text-center ${
          compactEmpty
            ? "py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:text-left"
            : "py-12"
        }`}
      >
        <div>
          <p className="text-sm font-semibold text-[#14171F]">{emptyTitle}</p>
          <p
            className={`text-xs text-slate-500 mt-1 ${
              compactEmpty ? "" : "max-w-sm mx-auto"
            }`}
          >
            {emptyDescription}
          </p>
        </div>
        <button
          type="button"
          onClick={() => (onEmptyAction ? onEmptyAction() : openWhatsAppConsult())}
          className={`inline-flex items-center justify-center gap-2 bg-[#111827] hover:bg-slate-800 text-white text-xs font-semibold px-4.5 py-2.5 rounded-full transition-colors cursor-pointer shrink-0 ${
            compactEmpty ? "self-center sm:self-auto" : "mt-5"
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>{emptyActionLabel}</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <div className={`grid ${columnsClassName} gap-x-2 gap-y-4 sm:gap-x-3 sm:gap-y-6`}>
        {products.map((dev) => {
          const gallery = getProductImages(dev);
          const coverImage = gallery[0] || "/logo.jpg";
          const isOutOfStock = dev.inStock === false;

          return (
            <button
              key={dev.id}
              type="button"
              onClick={() => setSelectedProduct(dev)}
              className="group text-left flex flex-col cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B57F2] focus-visible:ring-offset-2 rounded-lg"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#F0F2F5] border border-black/[0.06]">
                <img
                  src={coverImage}
                  alt={dev.name}
                  loading="lazy"
                  className={`w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
                    isOutOfStock ? "opacity-60 grayscale-[30%]" : ""
                  }`}
                />
                {isOutOfStock && (
                  <span className="absolute top-2 left-2 bg-black/75 text-white text-[10px] font-medium px-2 py-0.5 rounded-md">
                    Agotado
                  </span>
                )}
              </div>

              <span className="mt-1.5 sm:mt-2 px-0.5 text-[13px] sm:text-[14px] font-medium text-[#14171F] leading-snug line-clamp-2 group-hover:text-[#1B57F2] transition-colors">
                {dev.name}
              </span>
            </button>
          );
        })}
      </div>

      <ProductDetailModal
        key={selectedProduct?.id || "closed"}
        product={selectedProduct}
        whatsappNumber={WHATSAPP_NUMBER}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(prod) =>
          addToCart({
            id: prod.id,
            title: prod.name,
            subtitle: `${prod.subtitle || prod.category} · ${prod.grade || "Garantizado"}`,
            price: prod.price,
          })
        }
      />
    </>
  );
}
