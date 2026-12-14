"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Gift,
  Package,
  RefreshCw,
  ShoppingBag,
  Tag,
  ChevronRight,
} from "lucide-react";

import type {
  MembershipTemplateDetail,
  MembershipTemplateDetailResponse,
  TemplateProduct,
} from "../types/membershipTemplate.types";

type PriceValue = string | number | null | undefined;

interface DetailState {
  slug: string;
  template: MembershipTemplateDetail | null;
  error: string;
}

function parsePrice(value: PriceValue): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const amount = Number(value);

  if (!Number.isFinite(amount) || !Number.isSafeInteger(amount)) {
    return null;
  }

  return amount;
}

function formatCurrency(value: PriceValue): string {
  const amount = parsePrice(value);

  if (amount === null) return "Liên hệ";

  return `${new Intl.NumberFormat("vi-VN").format(amount)} ₫`;
}

function isDiscounted(giaNiemYet: PriceValue, giaBan: PriceValue): boolean {
  const original = parsePrice(giaNiemYet);
  const current = parsePrice(giaBan);

  return original !== null && current !== null && original > current;
}

function calculateDiscount(giaNiemYet: PriceValue, giaBan: PriceValue): number {
  const original = parsePrice(giaNiemYet);
  const current = parsePrice(giaBan);

  if (
    original === null ||
    current === null ||
    original <= 0 ||
    current >= original
  ) {
    return 0;
  }

  return Math.floor(((original - current) / original) * 100);
}

function calculateSaving(
  giaNiemYet: PriceValue,
  giaBan: PriceValue,
): number | null {
  const original = parsePrice(giaNiemYet);
  const current = parsePrice(giaBan);

  if (original === null || current === null || original <= current) {
    return null;
  }

  return original - current;
}

/* PRODUCT CARD */
function ProductCard({
  product,
  index,
}: {
  product: TemplateProduct;
  index: number;
}) {
  return (
    <article className="group w-[210px] shrink-0 snap-start overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition hover:shadow-md sm:w-[230px]">
      <div className="relative aspect-square overflow-hidden bg-[#FFF8FB]">
        {product.anh_san_pham ? (
          <Image
            src={product.anh_san_pham}
            alt={product.ten_san_pham}
            fill
            unoptimized
            sizes="230px"
            className="object-contain p-4 transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className="h-12 w-12 text-pink-200" />
          </div>
        )}

        <span className="absolute left-3 top-3 flex h-7 min-w-7 items-center justify-center rounded-lg bg-white/95 px-2 text-[11px] font-bold text-pink-600 shadow-sm">
          {String(index + 1).padStart(2, "0")}
        </span>

        <span className="absolute bottom-3 right-3 rounded-lg bg-pink-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
          x{product.so_luong}
        </span>
      </div>

      <div className="p-3.5">
        {product.thuong_hieu && (
          <p className="mb-1.5 truncate text-[10px] font-bold uppercase tracking-wider text-pink-600">
            {product.thuong_hieu}
          </p>
        )}

        <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-gray-800">
          {product.ten_san_pham}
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

        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
          <span className="truncate text-xs text-gray-500">
            {product.don_vi_tinh || "Sản phẩm"}
          </span>

          <span className="ml-2 shrink-0 text-xs font-semibold text-pink-600">
            Số lượng: {product.so_luong}
          </span>
        </div>
      </div>
    </article>
  );
}

/* LOADING */
function LoadingView() {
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

/* ERROR */
function ErrorView({ message }: { message: string }) {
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
            onClick={() => window.location.reload()}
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

/* MAIN PAGE CONTENT */
function MembershipTemplateDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [detailState, setDetailState] = useState<DetailState>({
    slug: "",
    template: null,
    error: "",
  });

  useEffect(() => {
    if (!slug) return;

    const controller = new AbortController();

    async function fetchDetail() {
      try {
        const response = await fetch(
          `/api/cong-khai/mau-the-thanh-vien/${encodeURIComponent(slug)}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result: MembershipTemplateDetailResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không tìm thấy thông tin mẫu thẻ.",
          );
        }

        if (!controller.signal.aborted) {
          setDetailState({
            slug,
            template: result.data,
            error: "",
          });
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        if (!controller.signal.aborted) {
          setDetailState({
            slug,
            template: null,
            error:
              err instanceof Error
                ? err.message
                : "Đã xảy ra lỗi khi tải thông tin mẫu thẻ.",
          });
        }
      }
    }

    fetchDetail();

    return () => controller.abort();
  }, [slug]);

  const isCurrentSlug = detailState.slug === slug;
  const loading = Boolean(slug) && !isCurrentSlug;

  if (!slug) {
    return <ErrorView message="Không tìm thấy đường dẫn mẫu thẻ." />;
  }

  if (loading) {
    return <LoadingView />;
  }

  const template = isCurrentSlug ? detailState.template : null;
  const error = isCurrentSlug ? detailState.error : "";

  if (error || !template) {
    return (
      <ErrorView
        message={error || "Mẫu thẻ này không tồn tại hoặc đã ngừng hiển thị."}
      />
    );
  }

  const products = Array.isArray(template.san_pham) ? template.san_pham : [];

  const hasDiscount = isDiscounted(template.gia_niem_yet, template.gia_ban);

  const discountPercent = calculateDiscount(
    template.gia_niem_yet,
    template.gia_ban,
  );

  const saving = calculateSaving(template.gia_niem_yet, template.gia_ban);

  const totalProductQuantity = products.reduce(
    (total, product) => total + Math.max(0, Number(product.so_luong) || 0),
    0,
  );

  const coverImage = template.anh_bia || template.anh_goi;

  const galleryImages = [
    ...new Set([template.anh_bia, template.anh_goi].filter(Boolean)),
  ] as string[];

  return (
    <main className="min-h-screen overflow-hidden bg-[#fffafd] pb-12 sm:pb-20">
      {/* BREADCRUMB */}
      <div className="border-b border-pink-50 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap text-xs text-gray-500 sm:text-sm">
            <Link href="/" className="shrink-0 hover:text-pink-600">
              Trang chủ
            </Link>

            <ChevronRight className="h-3 w-3 shrink-0" />

            <Link
              href="/mau-the-thanh-vien"
              className="shrink-0 hover:text-pink-600"
            >
              Mẫu thẻ thành viên
            </Link>

            <ChevronRight className="h-3 w-3 shrink-0" />

            <span className="truncate font-medium text-pink-600">
              {template.ten_goi}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4">
        {/* BACK */}
        <div className="py-4 sm:py-6">
          <Link
            href="/mau-the-thanh-vien"
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 transition hover:text-pink-600 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại danh sách mẫu thẻ
          </Link>
        </div>

        {/* MAIN INFORMATION */}
        <section className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
          {/* IMAGE GALLERY */}
          <div className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm sm:rounded-3xl">
              {coverImage ? (
                <Image
                  src={coverImage}
                  alt={template.ten_goi}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-pink-50">
                  <Gift className="h-20 w-20 text-pink-200 sm:h-24 sm:w-24" />
                </div>
              )}

              {hasDiscount && discountPercent > 0 && (
                <span className="absolute left-3 top-3 rounded-full bg-pink-600 px-3 py-1.5 text-xs font-bold text-white shadow-lg sm:left-5 sm:top-5 sm:px-4 sm:py-2 sm:text-sm">
                  Giảm {discountPercent}%
                </span>
              )}
            </div>

            {/* IMAGE THUMBNAILS */}
            {galleryImages.length > 1 && (
              <div className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {galleryImages.map((image, index) => (
                  <div
                    key={image}
                    className="relative aspect-[5/3] w-28 shrink-0 snap-start overflow-hidden rounded-xl border border-pink-100 bg-white sm:w-36"
                  >
                    <Image
                      src={image}
                      alt={`${template.ten_goi} - Hình ${index + 1}`}
                      fill
                      unoptimized
                      sizes="144px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* TEMPLATE INFORMATION */}
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-pink-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-pink-700 sm:text-xs">
                Mẫu thẻ thành viên
              </span>

              <span className="rounded-full bg-gray-100 px-3 py-1.5 text-[10px] font-medium text-gray-600 sm:text-xs">
                Mã: {template.ma_goi}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold leading-tight text-gray-900 sm:text-3xl lg:text-4xl">
              {template.ten_goi}
            </h1>

            {template.mo_ta && (
              <p className="mt-3 text-sm leading-7 text-gray-600 sm:mt-5 sm:text-base sm:leading-8">
                {template.mo_ta}
              </p>
            )}

            {/* PRICE BOX */}
            <div className="mt-5 rounded-2xl border border-pink-100 bg-white p-4 shadow-sm sm:mt-7 sm:p-6">
              <p className="text-xs font-medium text-gray-500 sm:text-sm">
                Giá bán mẫu thẻ
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2 sm:gap-3">
                <span className="text-2xl font-extrabold text-pink-600 sm:text-3xl">
                  {formatCurrency(template.gia_ban)}
                </span>

                {hasDiscount && (
                  <span className="text-sm text-gray-400 line-through sm:text-base">
                    {formatCurrency(template.gia_niem_yet)}
                  </span>
                )}
              </div>

              {saving !== null && discountPercent > 0 && (
                <p className="mt-2 text-xs font-medium text-green-600 sm:text-sm">
                  Tiết kiệm {formatCurrency(saving)}
                </p>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 sm:mt-5 sm:gap-4 sm:pt-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-50 sm:h-10 sm:w-10">
                    <CalendarDays className="h-4 w-4 text-pink-600 sm:h-5 sm:w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] text-gray-400 sm:text-xs">
                      Thời hạn
                    </p>
                    <p className="text-xs font-bold text-gray-800 sm:text-sm">
                      {template.thoi_han_ngay !== null
                        ? `${template.thoi_han_ngay} ngày`
                        : "Không giới hạn"}
                    </p>
                  </div>
                </div>

                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-50 sm:h-10 sm:w-10">
                    <ShoppingBag className="h-4 w-4 text-pink-600 sm:h-5 sm:w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] text-gray-400 sm:text-xs">
                      Sản phẩm đi kèm
                    </p>
                    <p className="text-xs font-bold text-gray-800 sm:text-sm">
                      {products.length} sản phẩm
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* BENEFITS */}
            <div className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3">
              <div className="flex items-start gap-2.5 text-xs leading-5 text-gray-600 sm:text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                Danh sách sản phẩm và số lượng được thể hiện rõ ràng.
              </div>

              <div className="flex items-start gap-2.5 text-xs leading-5 text-gray-600 sm:text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                Thông tin mẫu thẻ được cập nhật từ hệ thống.
              </div>
            </div>
          </div>
        </section>

        {/* DETAILED CONTENT */}
        {template.noi_dung_chi_tiet && (
          <section className="mt-10 sm:mt-16">
            <div className="mb-4 sm:mb-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-pink-600 sm:text-sm">
                Thông tin chi tiết
              </p>

              <h2 className="mt-1.5 text-xl font-extrabold text-gray-900 sm:mt-2 sm:text-2xl">
                Giới thiệu mẫu thẻ
              </h2>
            </div>

            <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-8">
              <div className="whitespace-pre-line text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
                {template.noi_dung_chi_tiet}
              </div>
            </div>
          </section>
        )}

        {/* PRODUCTS */}
        <section className="mt-10 sm:mt-16">
          <div className="mb-5 flex items-end justify-between gap-3 sm:mb-7">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-pink-600 sm:text-sm">
                Sản phẩm đi kèm
              </p>

              <h2 className="mt-1.5 text-xl font-extrabold text-gray-900 sm:mt-2 sm:text-2xl md:text-3xl">
                Sản phẩm thuộc mẫu thẻ
              </h2>

              <p className="mt-1.5 text-xs text-gray-500 sm:mt-2 sm:text-sm">
                Vuốt ngang để xem các sản phẩm đi kèm.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-pink-50 px-2.5 py-2 text-xs font-bold text-pink-700 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-3 sm:text-sm">
              <Tag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {products.length}
              <span className="hidden sm:inline">sản phẩm</span>
            </div>
          </div>

          {products.length > 0 ? (
            <>
              <div className="-mx-4 overflow-x-auto px-4 pb-4 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0">
                <div className="flex w-max gap-3 sm:gap-4">
                  {products.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={index}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-pink-100 bg-white p-3.5 sm:mt-5 sm:p-5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-50 sm:h-11 sm:w-11">
                    <Package className="h-5 w-5 text-pink-600" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-800 sm:text-sm">
                      Tổng số lượng sản phẩm
                    </p>
                    <p className="text-[10px] text-gray-500 sm:text-xs">
                      Theo cấu hình mẫu thẻ
                    </p>
                  </div>
                </div>

                <p className="shrink-0 text-xl font-extrabold text-pink-600 sm:text-2xl">
                  {totalProductQuantity}
                </p>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-pink-200 bg-white px-5 py-12 text-center sm:rounded-3xl sm:py-16">
              <Package className="mx-auto h-10 w-10 text-pink-200 sm:h-12 sm:w-12" />

              <h3 className="mt-4 text-sm font-bold text-gray-800 sm:text-base">
                Chưa có sản phẩm
              </h3>

              <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                Mẫu thẻ này hiện chưa được cấu hình sản phẩm đi kèm.
              </p>
            </div>
          )}
        </section>

        {/* BOTTOM NAVIGATION */}
        <div className="mt-10 flex justify-center sm:mt-16">
          <Link
            href="/mau-the-thanh-vien"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-pink-200 transition hover:-translate-y-0.5 hover:bg-pink-700 sm:px-7 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Xem các mẫu thẻ khác
          </Link>
        </div>
      </div>
    </main>
  );
}

/* MAIN PAGE - SUSPENSE */
export default function MembershipTemplateDetailPage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <MembershipTemplateDetailContent />
    </Suspense>
  );
}
