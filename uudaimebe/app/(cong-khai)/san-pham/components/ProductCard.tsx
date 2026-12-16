import Image from "next/image";
import Link from "next/link";
import { ImageOff, Package, ArrowUpRight } from "lucide-react";

import type { SanPhamCongKhai } from "@/server/cong-khai/san-pham";

interface ProductCardProps {
  product: SanPhamCongKhai;
  index: number;
}

function formatCurrency(value: number | null | undefined): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value)) ||
    Number(value) < 0
  ) {
    return "Liên hệ";
  }

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const productName = product.ten_san_pham?.trim() || "Quà tặng";
  const productHref = `/san-pham/${encodeURIComponent(product.slug)}`;
  const imageUrl = product.anh_san_pham?.trim();

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-lg">
      <Link
        href={productHref}
        aria-label={`Xem chi tiết ${productName}`}
        className="block"
      >
        <div className="relative aspect-square overflow-hidden bg-[#FFF8FB]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={`Hình ảnh ${productName}`}
              fill
              unoptimized
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="object-contain p-3 transition duration-500 group-hover:scale-105 sm:p-5"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-pink-300">
              <ImageOff className="h-10 w-10 sm:h-12 sm:w-12" />
            </div>
          )}

          <span className="absolute left-2.5 top-2.5 flex h-7 min-w-7 items-center justify-center rounded-lg bg-white/95 px-2 text-[10px] font-bold text-pink-600 shadow-sm">
            {String(index + 1).padStart(2, "0")}
          </span>

          <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-white/95 p-2 text-pink-600 shadow-sm transition group-hover:bg-pink-600 group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <div className="px-3.5 pt-3.5 sm:px-4">
          {product.thuong_hieu && (
            <p className="mb-1.5 truncate text-[10px] font-bold uppercase tracking-wider text-pink-600">
              {product.thuong_hieu}
            </p>
          )}

          <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-gray-800 transition group-hover:text-pink-600">
            {productName}
          </h3>
        </div>
      </Link>

      <div className="mt-auto px-3.5 pb-3.5 sm:px-4 sm:pb-4">
        {product.mo_ta && (
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-500">
            {product.mo_ta}
          </p>
        )}

        <div className="mt-3 border-t border-gray-100 pt-3">
          <p className="text-[10px] font-medium text-gray-400">
            Giá trị quà tặng
          </p>

          <p className="mt-1 text-base font-extrabold text-pink-600">
            {formatCurrency(product.gia_niem_yet)}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-gray-500">
            <Package className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {product.don_vi_tinh || "Quà tặng"}
            </span>
          </span>
        </div>

        <Link
          href={productHref}
          className="mt-3 flex w-full items-center justify-center rounded-xl bg-pink-50 px-3 py-2.5 text-xs font-bold text-pink-600 transition hover:bg-pink-600 hover:text-white"
        >
          Xem chi tiết quà tặng
        </Link>
      </div>
    </article>
  );
}
