"use client";

import Link from "next/link";
import { useState } from "react";

import type { SanPhamChiTiet } from "./ProductDetail";
import {
  ProductGallery,
  ProductInfoRow,
  ProductPrice,
} from "./ProductDetailParts";

interface ProductDetailViewProps {
  product: SanPhamChiTiet;
}

export default function ProductDetailView({ product }: ProductDetailViewProps) {
  const allImages = [product.anh_san_pham, ...(product.anh_phu || [])].filter(
    (image): image is string => Boolean(image),
  );

  const [selectedImage, setSelectedImage] = useState<string | null>(
    allImages[0] || null,
  );

  return (
    <main className="min-h-screen bg-white">
      <section className="border-b border-gray-100 bg-gray-50/70">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="transition hover:text-pink-600">
              Trang chủ
            </Link>

            <span>/</span>

            <Link href="/san-pham" className="transition hover:text-pink-600">
              Quà tặng
            </Link>

            <span>/</span>

            <span className="max-w-[220px] truncate font-medium text-gray-800">
              {product.ten_san_pham}
            </span>
          </nav>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <ProductGallery
            productName={product.ten_san_pham}
            mainImage={product.anh_san_pham}
            images={product.anh_phu || []}
            selectedImage={selectedImage}
            onSelectImage={setSelectedImage}
          />

          <div className="space-y-7">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-pink-50 px-3 py-1.5 text-xs font-semibold text-pink-600">
                  Quà tặng
                </span>

                {product.thuong_hieu && (
                  <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
                    {product.thuong_hieu}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold leading-tight text-gray-900 sm:text-3xl lg:text-4xl">
                {product.ten_san_pham}
              </h1>
            </div>

            <ProductPrice product={product} />

            <div className="rounded-2xl border border-gray-100 px-5">
              {product.thuong_hieu && (
                <ProductInfoRow
                  label="Thương hiệu"
                  value={product.thuong_hieu}
                />
              )}

              {product.don_vi_tinh && (
                <ProductInfoRow
                  label="Đơn vị tính"
                  value={product.don_vi_tinh}
                />
              )}
            </div>

            <div className="rounded-2xl border border-pink-100 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-pink-50 text-xl">
                  💗
                </div>

                <div>
                  <h2 className="font-semibold text-gray-900">
                    Đồng hành cùng mẹ và bé
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Những món quà dành cho hành trình yêu thương.
                  </p>
                </div>
              </div>

              <Link
                href="/mau-the-thanh-vien"
                className="mt-5 flex w-full items-center justify-center rounded-full bg-pink-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-pink-700"
              >
                Khám phá thẻ thành viên
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-gray-100 pt-10 sm:mt-20 sm:pt-14">
          <div className="max-w-4xl">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-600">
                Thông tin sản phẩm
              </p>

              <h2 className="mt-2 text-2xl font-bold text-gray-900">
                Mô tả chi tiết
              </h2>
            </div>

            {product.mo_ta?.trim() ? (
              <div className="whitespace-pre-line text-sm leading-8 text-gray-600 sm:text-base">
                {product.mo_ta}
              </div>
            ) : (
              <p className="text-sm leading-7 text-gray-500">
                Thông tin mô tả sản phẩm đang được cập nhật.
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 rounded-3xl bg-gradient-to-r from-pink-50 to-rose-50 px-6 py-8 sm:px-10 sm:py-10">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-lg font-bold text-gray-900">
                Khám phá thêm những món quà dành cho mẹ và bé
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Cùng Cộng Đồng Bầu lưu giữ hành trình 1000 ngày vàng đầu đời.
              </p>
            </div>

            <Link
              href="/san-pham"
              className="inline-flex shrink-0 items-center justify-center rounded-full border border-pink-200 bg-white px-6 py-3 text-sm font-semibold text-pink-600 transition hover:bg-pink-600 hover:text-white"
            >
              Xem tất cả quà tặng
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
