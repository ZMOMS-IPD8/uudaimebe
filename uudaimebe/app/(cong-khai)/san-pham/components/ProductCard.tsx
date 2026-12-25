"use client";

import Image from "next/image";
import Link from "next/link";
import { ImageOff, Play } from "lucide-react";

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

function getYouTubeId(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;

  try {
    const url = new URL(value.trim());
    const hostname = url.hostname.toLowerCase();

    if (hostname === "youtu.be" || hostname === "www.youtu.be") {
      return url.pathname.split("/").filter(Boolean)[0] || null;
    }

    if (
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtube-nocookie.com",
        "www.youtube-nocookie.com",
      ].includes(hostname)
    ) {
      return (
        url.searchParams.get("v") ||
        url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ||
        null
      );
    }
  } catch {
    return null;
  }

  return null;
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const productName = product.ten_san_pham?.trim() || "Quà tặng";
  const productHref = `/san-pham/${encodeURIComponent(product.slug)}`;
  const imageUrl = product.anh_san_pham?.trim();
  const youtubeId = getYouTubeId(imageUrl);

  const displayImage = youtubeId
    ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
    : imageUrl;

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-pink-100 bg-white shadow-sm transition duration-200 hover:border-pink-200 hover:shadow-md sm:rounded-2xl">
      <Link
        href={productHref}
        aria-label={`Xem chi tiết ${productName}`}
        className="block"
      >
        <div className="relative aspect-square overflow-hidden bg-[#fff8fb]">
          {displayImage ? (
            <Image
              src={displayImage}
              alt={
                youtubeId ? `Video ${productName}` : `Hình ảnh ${productName}`
              }
              fill
              unoptimized
              sizes="(max-width: 399px) 50vw, (max-width: 640px) 45vw, (max-width: 1024px) 33vw, 20vw"
              className="object-contain p-2 transition-transform duration-300 group-hover:scale-105 sm:p-4"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-pink-300">
              <ImageOff className="h-8 w-8 sm:h-12 sm:w-12" />
            </div>
          )}

          {youtubeId && (
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-pink-600/90 text-white shadow-md sm:h-12 sm:w-12">
                <Play className="h-4 w-4 fill-current sm:h-5 sm:w-5" />
              </span>
            </span>
          )}

          <span className="absolute left-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-md bg-white/95 px-1 text-[9px] font-bold text-pink-600 shadow-sm sm:left-2.5 sm:top-2.5 sm:h-7 sm:min-w-7 sm:px-1.5 sm:text-[10px]">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-2 sm:p-3.5">
        {product.thuong_hieu && (
          <p className="mb-1 truncate text-[8px] font-bold uppercase tracking-wider text-pink-600 sm:mb-1.5 sm:text-[10px]">
            {product.thuong_hieu}
          </p>
        )}

        <Link
          href={productHref}
          aria-label={`Xem chi tiết ${productName}`}
          className="block"
        >
          <h3 className="line-clamp-2 min-h-8 text-[11px] font-bold leading-[1.45] text-gray-800 transition-colors group-hover:text-pink-600 sm:min-h-10 sm:text-sm sm:leading-5">
            {productName}
          </h3>
        </Link>

        <div className="mt-auto border-t border-gray-100 pt-2 sm:pt-3">
          <p className="text-[8px] font-medium text-gray-400 sm:text-[10px]">
            Giá trị quà tặng
          </p>

          <p className="mt-0.5 break-words text-[11px] font-extrabold leading-snug text-pink-600 sm:mt-1 sm:text-base">
            {formatCurrency(product.gia_niem_yet)}
          </p>
        </div>
      </div>
    </article>
  );
}
