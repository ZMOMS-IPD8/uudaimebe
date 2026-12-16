"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  Package,
  ShoppingBag,
  Tag,
} from "lucide-react";

import type { MembershipTemplateDetail } from "../../types/membershipTemplate.types";

import {
  ErrorView,
  LoadingView,
  ProductCard,
} from "./MembershipTemplateDetailParts";

type PriceValue = string | number | null | undefined;

interface Props {
  status: "loading" | "error" | "success";
  template?: MembershipTemplateDetail;
  error?: string;
  onRetry?: () => void;
}

const CONTACT_URL =
  process.env.NEXT_PUBLIC_ZALO_GROUP_ACTIVATE || "https://zalo.me";

const DEFAULT_TEMPLATE_NAME = "Thẻ thành viên Cộng Đồng Bầu";

function getSafeText(
  value: string | null | undefined,
  fallback: string,
): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function getSafeImage(value: string | null | undefined): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function parsePrice(value: PriceValue): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const amount = Number(value);

  return Number.isSafeInteger(amount) && amount >= 0 ? amount : null;
}

function formatCurrency(value: PriceValue): string {
  const amount = parsePrice(value);

  if (amount === null) return "Liên hệ";

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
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

function DetailContent({ template }: { template: MembershipTemplateDetail }) {
  const templateName = getSafeText(template.ten_the, DEFAULT_TEMPLATE_NAME);

  const products = Array.isArray(template.san_pham) ? template.san_pham : [];

  const discountPercent = calculateDiscount(
    template.gia_niem_yet,
    template.gia_ban,
  );

  const saving = calculateSaving(template.gia_niem_yet, template.gia_ban);

  const hasDiscount = discountPercent > 0;

  const totalProductQuantity = products.reduce(
    (total, product) => total + Math.max(0, Number(product.so_luong) || 0),
    0,
  );

  const coverImage =
    getSafeImage(template.anh_bia) || getSafeImage(template.anh_the);

  const galleryImages = [
    ...new Set(
      [template.anh_bia, template.anh_the]
        .map(getSafeImage)
        .filter((image): image is string => image !== null),
    ),
  ];

  const contactMessage = encodeURIComponent(
    `Xin chào, tôi muốn được tư vấn và hỗ trợ mua thẻ ${templateName} (Mã thẻ: ${template.ma_the}).`,
  );

  const contactUrl = `${CONTACT_URL}${CONTACT_URL.includes("?") ? "&" : "?"}text=${contactMessage}`;

  return (
    <main className="min-h-screen overflow-hidden bg-[#fffafd] pb-12 sm:pb-20">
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
              Thẻ thành viên Cộng Đồng Bầu
            </Link>

            <ChevronRight className="h-3 w-3 shrink-0" />

            <span className="truncate font-medium text-pink-600">
              {templateName}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4">
        <div className="py-4 sm:py-6">
          <Link
            href="/mau-the-thanh-vien"
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 transition hover:text-pink-600 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại danh sách thẻ thành viên
          </Link>
        </div>

        <section className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm sm:rounded-3xl">
              {coverImage ? (
                <Image
                  src={coverImage}
                  alt={`Hình ảnh ${templateName}`}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div
                  role="img"
                  aria-label={`Chưa có hình ảnh ${templateName}`}
                  className="flex h-full items-center justify-center bg-pink-50"
                >
                  <Package className="h-20 w-20 text-pink-200 sm:h-24 sm:w-24" />
                </div>
              )}

              {hasDiscount && (
                <span className="absolute left-3 top-3 rounded-full bg-pink-600 px-3 py-1.5 text-xs font-bold text-white shadow-lg sm:left-5 sm:top-5 sm:px-4 sm:py-2 sm:text-sm">
                  Giảm {discountPercent}%
                </span>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {galleryImages.map((image, index) => (
                  <div
                    key={image}
                    className="relative aspect-[5/3] w-28 shrink-0 snap-start overflow-hidden rounded-xl border border-pink-100 bg-white sm:w-36"
                  >
                    <Image
                      src={image}
                      alt={`Hình ảnh ${templateName}, ảnh ${index + 1}`}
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

          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-pink-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-pink-700 sm:text-xs">
                Thẻ thành viên Cộng Đồng Bầu
              </span>

              <span className="rounded-full bg-gray-100 px-3 py-1.5 text-[10px] font-medium text-gray-600 sm:text-xs">
                Mã thẻ: {template.ma_the}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold leading-tight text-gray-900 sm:text-3xl lg:text-4xl">
              {templateName}
            </h1>

            {template.mo_ta && (
              <p className="mt-3 text-sm leading-7 text-gray-600 sm:mt-5 sm:text-base sm:leading-8">
                {template.mo_ta}
              </p>
            )}

            <div className="mt-5 rounded-2xl border border-pink-100 bg-white p-4 shadow-sm sm:mt-7 sm:p-6">
              <p className="text-xs font-medium text-gray-500 sm:text-sm">
                Giá bán thẻ thành viên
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

              {saving !== null && hasDiscount && (
                <p className="mt-2 text-xs font-medium text-green-600 sm:text-sm">
                  Tiết kiệm {formatCurrency(saving)}
                </p>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 sm:mt-5 sm:gap-4 sm:pt-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-50 sm:h-10 sm:w-10">
                    <ShoppingBag className="h-4 w-4 text-pink-600 sm:h-5 sm:w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] text-gray-400 sm:text-xs">
                      Quà tặng đi kèm
                    </p>

                    <p className="text-xs font-bold text-gray-800 sm:text-sm">
                      {products.length} loại quà tặng
                    </p>
                  </div>
                </div>

                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-50 sm:h-10 sm:w-10">
                    <Package className="h-4 w-4 text-pink-600 sm:h-5 sm:w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] text-gray-400 sm:text-xs">
                      Tổng số lượng
                    </p>

                    <p className="text-xs font-bold text-gray-800 sm:text-sm">
                      {totalProductQuantity} quà tặng
                    </p>
                  </div>
                </div>
              </div>

              <a
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-pink-200 transition hover:-translate-y-0.5 hover:bg-[#C33169]"
              >
                <MessageCircle className="h-5 w-5" />
                Liên hệ để được hỗ trợ mua thẻ
              </a>

              <p className="mt-3 text-center text-[11px] leading-5 text-gray-400">
                Đội ngũ hỗ trợ sẽ tư vấn thông tin và hướng dẫn đặt mua thẻ.
              </p>
            </div>

            <div className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3">
              <div className="flex items-start gap-2.5 text-xs leading-5 text-gray-600 sm:text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                Danh mục quà tặng và số lượng được thể hiện rõ ràng.
              </div>

              <div className="flex items-start gap-2.5 text-xs leading-5 text-gray-600 sm:text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                Thông tin thẻ thành viên Cộng Đồng Bầu được cập nhật thường
                xuyên.
              </div>

              <div className="flex items-start gap-2.5 text-xs leading-5 text-gray-600 sm:text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                Được hỗ trợ tư vấn và hướng dẫn mua thẻ khi cần thiết.
              </div>
            </div>
          </div>
        </section>

        {template.noi_dung_chi_tiet && (
          <section className="mt-10 sm:mt-16">
            <div className="mb-4 sm:mb-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-pink-600 sm:text-sm">
                Thông tin chi tiết
              </p>

              <h2 className="mt-1.5 text-xl font-extrabold text-gray-900 sm:mt-2 sm:text-2xl">
                Giới thiệu thẻ thành viên
              </h2>
            </div>

            <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-8">
              <div className="whitespace-pre-line text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
                {template.noi_dung_chi_tiet}
              </div>
            </div>
          </section>
        )}

        <section className="mt-10 sm:mt-16">
          <div className="mb-5 flex items-end justify-between gap-3 sm:mb-7">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-pink-600 sm:text-sm">
                Quà tặng đi kèm
              </p>

              <h2 className="mt-1.5 text-xl font-extrabold text-gray-900 sm:mt-2 sm:text-2xl md:text-3xl">
                Danh mục quà tặng
              </h2>

              <p className="mt-1.5 text-xs text-gray-500 sm:mt-2 sm:text-sm">
                Các quà tặng và số lượng được cấu hình trong thẻ thành viên này.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-pink-50 px-2.5 py-2 text-xs font-bold text-pink-700 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-3 sm:text-sm">
              <Tag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {products.length}
              <span className="hidden sm:inline">loại quà tặng</span>
            </div>
          </div>

          {products.length > 0 ? (
            <>
              <div className="-mx-4 snap-x snap-mandatory overflow-x-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0">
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
                      Tổng số lượng quà tặng
                    </p>

                    <p className="text-[10px] text-gray-500 sm:text-xs">
                      Theo cấu hình của thẻ thành viên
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
                Chưa có quà tặng
              </h3>

              <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                Thông tin quà tặng đi kèm thẻ thành viên này hiện đang được cập
                nhật.
              </p>
            </div>
          )}
        </section>

        <div className="mt-10 flex justify-center sm:mt-16">
          <Link
            href="/mau-the-thanh-vien"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-pink-200 transition hover:-translate-y-0.5 hover:bg-pink-700 sm:px-7 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Xem các thẻ thành viên khác
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function MembershipTemplateDetailView({
  status,
  template,
  error,
  onRetry,
}: Props) {
  if (status === "loading") {
    return <LoadingView />;
  }

  if (status === "error" || !template) {
    return (
      <ErrorView
        message={error || "Không tìm thấy thông tin thẻ thành viên."}
        onRetry={onRetry}
      />
    );
  }

  return <DetailContent template={template} />;
}
