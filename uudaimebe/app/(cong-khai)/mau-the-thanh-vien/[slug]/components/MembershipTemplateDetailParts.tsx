import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Gift, Package, RefreshCw } from "lucide-react";

import type { TemplateProduct } from "../../types/membershipTemplate.types";

interface ProductCardProps {
  product: TemplateProduct;
  index: number;
}

interface ErrorViewProps {
  message: string;
  onRetry: () => void;
}

function getSafeText(
  value: string | null | undefined,
  fallback: string,
): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function getSafeImage(value: string | null | undefined): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function ProductCard({ product, index }: ProductCardProps) {
  const quantity = Math.max(0, Number(product.so_luong) || 0);

  const productName = getSafeText(product.ten_san_pham, "Sản phẩm đi kèm");

  const productImage = getSafeImage(product.anh_san_pham);

  return (
    <article className="group w-[210px] shrink-0 snap-start overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:w-[230px]">
      <div className="relative aspect-square overflow-hidden bg-[#FFF8FB]">
        {productImage ? (
          <Image
            src={productImage}
            alt={`Hình ảnh sản phẩm ${productName}`}
            fill
            unoptimized
            sizes="230px"
            className="object-contain p-4 transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            role="img"
            aria-label={`Chưa có hình ảnh ${productName}`}
            className="flex h-full items-center justify-center"
          >
            <Package aria-hidden="true" className="h-12 w-12 text-pink-200" />
          </div>
        )}

        <span className="absolute left-3 top-3 flex h-7 min-w-7 items-center justify-center rounded-lg bg-white/95 px-2 text-[11px] font-bold text-pink-600 shadow-sm">
          {String(index + 1).padStart(2, "0")}
        </span>

        <span className="absolute bottom-3 right-3 rounded-lg bg-pink-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
          x{quantity}
        </span>
      </div>

      <div className="p-3.5">
        {product.thuong_hieu && (
          <p className="mb-1.5 truncate text-[10px] font-bold uppercase tracking-wider text-pink-600">
            {product.thuong_hieu}
          </p>
        )}

        <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-gray-800">
          {productName}
        </h3>

        {product.ma_san_pham && (
          <p className="mt-1.5 truncate text-[11px] text-gray-400">
            Mã: {product.ma_san_pham}
          </p>
        )}

        {product.mo_ta && (
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-500">
            {product.mo_ta}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
          <span className="truncate text-xs text-gray-500">
            {product.don_vi_tinh || "Sản phẩm"}
          </span>

          <span className="shrink-0 text-xs font-semibold text-pink-600">
            SL: {quantity}
          </span>
        </div>
      </div>
    </article>
  );
}

export function LoadingView() {
  return (
    <main className="min-h-screen bg-[#fffafd]">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 h-5 w-36 animate-pulse rounded bg-pink-100" />

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-3xl bg-pink-100" />

          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded bg-pink-100" />
            <div className="h-5 w-full animate-pulse rounded bg-pink-100" />
            <div className="h-5 w-2/3 animate-pulse rounded bg-pink-100" />
            <div className="h-28 animate-pulse rounded-2xl bg-pink-100" />
          </div>
        </div>
      </div>
    </main>
  );
}

export function ErrorView({ message, onRetry }: ErrorViewProps) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#fffafd] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-pink-50">
          <Gift className="h-7 w-7 text-pink-500" />
        </div>

        <h1 className="text-lg font-bold text-gray-800 sm:text-xl">
          Không tìm thấy mẫu thẻ
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-500">{message}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-pink-700"
          >
            <RefreshCw className="h-4 w-4" />
            Thử lại
          </button>

          <Link
            href="/mau-the-thanh-vien"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại
          </Link>
        </div>
      </div>
    </main>
  );
}
