import Image from "next/image";
import { Gift, Package, Play, RefreshCw, ArrowLeft } from "lucide-react";
import Link from "next/link";

import type { TemplateProduct } from "../../types/membershipTemplate.types";

interface ProductCardProps {
  product: TemplateProduct;
  index: number;
}

type MediaType = "image" | "youtube" | "video" | "unknown";

interface MediaInfo {
  type: MediaType;
  url: string | null;
}

function getSafeText(
  value: string | null | undefined,
  fallback: string,
): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function parsePrice(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;

  const amount = Number(value);

  return Number.isSafeInteger(amount) && amount >= 0 ? amount : null;
}

function formatCurrency(value: string | number | null | undefined): string {
  const amount = parsePrice(value);

  if (amount === null) return "Liên hệ";

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getMediaInfo(value: string | null | undefined): MediaInfo {
  if (typeof value !== "string" || !value.trim()) {
    return { type: "unknown", url: null };
  }

  const url = value.trim();

  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();

    if (
      hostname === "youtube.com" ||
      hostname === "www.youtube.com" ||
      hostname === "m.youtube.com" ||
      hostname === "youtube-nocookie.com" ||
      hostname === "www.youtube-nocookie.com"
    ) {
      const videoId =
        parsed.searchParams.get("v") ||
        parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1];

      if (videoId) {
        return {
          type: "youtube",
          url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
        };
      }
    }

    if (hostname === "youtu.be") {
      const videoId = parsed.pathname.split("/").filter(Boolean)[0];

      if (videoId) {
        return {
          type: "youtube",
          url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
        };
      }
    }

    if (/\.(mp4|webm|ogg)$/i.test(parsed.pathname)) {
      return { type: "video", url };
    }

    if (
      /\.(jpg|jpeg|png|webp|gif|avif|svg)$/i.test(parsed.pathname) ||
      hostname.includes("supabase.co") ||
      hostname.includes("images.unsplash.com")
    ) {
      return { type: "image", url };
    }
  } catch {
    return { type: "unknown", url: null };
  }

  return { type: "unknown", url: null };
}

export function ProductCard({ product, index }: ProductCardProps) {
  const quantity = Math.max(0, Number(product.so_luong) || 0);
  const productName = getSafeText(product.ten_san_pham, "Quà tặng đi kèm");
  const media = getMediaInfo(product.anh_san_pham);
  const listedPrice = parsePrice(product.gia_niem_yet);
  const productHref = product.slug
    ? `/san-pham/${encodeURIComponent(product.slug)}`
    : null;

  return (
    <article className="group w-[210px] shrink-0 snap-start overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:w-[230px]">
      {productHref ? (
        <Link
          href={productHref}
          aria-label={`Xem chi tiết ${productName}`}
          className="block"
        >
          <div className="relative aspect-square overflow-hidden bg-[#FFF8FB]">
            {media.type === "image" && media.url && (
              <Image
                src={media.url}
                alt={`Hình ảnh quà tặng ${productName}`}
                fill
                unoptimized
                sizes="230px"
                className="object-contain p-4 transition duration-500 group-hover:scale-105"
              />
            )}

            {media.type === "youtube" && media.url && (
              <div className="absolute inset-0 bg-black">
                <iframe
                  src={media.url}
                  title={`Video quà tặng ${productName}`}
                  className="h-full w-full"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            )}

            {media.type === "video" && media.url && (
              <video
                src={media.url}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-contain"
                aria-label={`Video quà tặng ${productName}`}
              />
            )}

            {media.type === "unknown" && (
              <div
                role="img"
                aria-label={`Chưa có hình ảnh hoặc video ${productName}`}
                className="flex h-full items-center justify-center text-pink-300"
              >
                <Package aria-hidden="true" className="h-12 w-12" />
              </div>
            )}

            <span className="absolute left-3 top-3 z-10 flex h-7 min-w-7 items-center justify-center rounded-lg bg-white/95 px-2 text-[11px] font-bold text-pink-600 shadow-sm">
              {String(index + 1).padStart(2, "0")}
            </span>

            <span className="absolute bottom-3 right-3 z-10 rounded-lg bg-pink-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
              x{quantity}
            </span>

            {(media.type === "youtube" || media.type === "video") && (
              <span className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 rounded-lg bg-black/65 px-2 py-1 text-[10px] font-semibold text-white">
                <Play size={11} fill="currentColor" />
                VIDEO
              </span>
            )}
          </div>

          <div className="px-3.5 pt-3.5">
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
      ) : (
        <>
          <div className="relative aspect-square overflow-hidden bg-[#FFF8FB]">
            <div className="flex h-full items-center justify-center text-pink-300">
              <Package aria-hidden="true" className="h-12 w-12" />
            </div>

            <span className="absolute left-3 top-3 z-10 flex h-7 min-w-7 items-center justify-center rounded-lg bg-white/95 px-2 text-[11px] font-bold text-pink-600 shadow-sm">
              {String(index + 1).padStart(2, "0")}
            </span>

            <span className="absolute bottom-3 right-3 z-10 rounded-lg bg-pink-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
              x{quantity}
            </span>
          </div>

          <div className="px-3.5 pt-3.5">
            {product.thuong_hieu && (
              <p className="mb-1.5 truncate text-[10px] font-bold uppercase tracking-wider text-pink-600">
                {product.thuong_hieu}
              </p>
            )}

            <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-gray-800">
              {productName}
            </h3>
          </div>
        </>
      )}

      <div className="px-3.5 pb-3.5">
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
            {listedPrice !== null ? formatCurrency(listedPrice) : "Liên hệ"}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="truncate text-xs text-gray-500">
            {product.don_vi_tinh || "Quà tặng"}
          </span>

          <span className="shrink-0 text-xs font-semibold text-pink-600">
            SL: {quantity}
          </span>
        </div>

        {productHref && (
          <Link
            href={productHref}
            className="mt-3 flex w-full items-center justify-center rounded-xl bg-pink-50 px-3 py-2.5 text-xs font-bold text-pink-600 transition hover:bg-pink-600 hover:text-white"
          >
            Xem chi tiết quà tặng
          </Link>
        )}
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

export function ErrorView({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#fffafd] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-pink-50">
          <Gift className="h-7 w-7 text-pink-500" />
        </div>

        <h1 className="text-lg font-bold text-gray-800 sm:text-xl">
          Không tìm thấy sản phẩm
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-500">{message}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-pink-700"
            >
              <RefreshCw className="h-4 w-4" />
              Thử lại
            </button>
          )}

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
