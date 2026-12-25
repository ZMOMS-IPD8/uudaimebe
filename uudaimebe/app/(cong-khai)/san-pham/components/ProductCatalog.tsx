"use client";

import { useState } from "react";
import type { SanPhamCongKhai } from "@/server/cong-khai/san-pham";

import ProductCard from "./ProductCard";
import ProductEmpty from "./ProductEmpty";

interface ProductCatalogProps {
  products: SanPhamCongKhai[];
}

interface BrandGroup {
  id: string;
  name: string;
  products: SanPhamCongKhai[];
}

function groupProductsByBrand(products: SanPhamCongKhai[]): BrandGroup[] {
  const groups = new Map<string, BrandGroup>();

  for (const product of products) {
    const brandName = product.thuong_hieu?.trim() || "Thương hiệu khác";
    const normalizedName = brandName
      .normalize("NFC")
      .toLocaleLowerCase("vi-VN");
    const existingGroup = groups.get(normalizedName);

    if (existingGroup) {
      existingGroup.products.push(product);
    } else {
      groups.set(normalizedName, {
        id: `brand-${groups.size}`,
        name: brandName,
        products: [product],
      });
    }
  }

  return Array.from(groups.values()).sort((a, b) => {
    if (a.name === "Thương hiệu khác") return 1;
    if (b.name === "Thương hiệu khác") return -1;
    return a.name.localeCompare(b.name, "vi");
  });
}

export default function ProductCatalog({ products }: ProductCatalogProps) {
  const [activeBrand, setActiveBrand] = useState("all");

  const brandGroups = groupProductsByBrand(products);
  const selectedGroup = brandGroups.find((group) => group.id === activeBrand);
  const displayedGroups = selectedGroup ? [selectedGroup] : brandGroups;
  const displayedProducts = selectedGroup ? selectedGroup.products : products;

  if (products.length === 0) {
    return <ProductEmpty />;
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#fffafd]">
      <section className="relative overflow-hidden border-b border-pink-100/70 bg-gradient-to-br from-[#fff0f6] via-white to-[#fff7fb]">
        <div className="pointer-events-none absolute -right-20 -top-20 h-44 w-44 rounded-full bg-pink-100/60 blur-3xl sm:h-72 sm:w-72" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-40 w-40 rounded-full bg-rose-100/50 blur-3xl sm:h-64 sm:w-64" />

        <div className="relative mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
          <div className="max-w-2xl">
            <div className="mb-2 flex items-center gap-2 sm:mb-3">
              <span className="h-1 w-6 rounded-full bg-pink-500 sm:w-7" />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-pink-600 sm:text-xs sm:tracking-[0.18em]">
                Cộng Đồng Bầu
              </span>
            </div>

            <h1 className="text-[25px] font-extrabold leading-[1.25] tracking-tight text-gray-900 sm:text-4xl sm:leading-tight lg:text-5xl">
              Quà tặng dành cho
              <span className="block text-pink-600 sm:inline"> mẹ và bé</span>
            </h1>

            <p className="mt-2.5 max-w-lg text-xs leading-5 text-gray-600 sm:mt-4 sm:text-sm sm:leading-7">
              Khám phá những sản phẩm từ các thương hiệu đồng hành cùng Cộng
              Đồng Bầu.
            </p>

            <div className="mt-4 flex flex-wrap gap-2 sm:mt-6">
              <span className="rounded-full border border-pink-100 bg-white/90 px-3 py-1.5 text-[11px] text-gray-600 sm:text-xs">
                <span className="font-extrabold text-pink-600">
                  {products.length}
                </span>{" "}
                sản phẩm
              </span>

              <span className="rounded-full border border-pink-100 bg-white/90 px-3 py-1.5 text-[11px] text-gray-600 sm:text-xs">
                <span className="font-extrabold text-pink-600">
                  {brandGroups.length}
                </span>{" "}
                thương hiệu
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-pink-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 sm:py-5 lg:px-8">
          <div className="mb-2.5 flex items-center justify-between gap-3 sm:mb-3">
            <div>
              <h2 className="text-sm font-bold text-gray-900 sm:text-base">
                Thương hiệu
              </h2>
              <p className="mt-0.5 text-[10px] text-gray-500 sm:text-xs">
                Chọn thương hiệu để lọc sản phẩm
              </p>
            </div>

            <span className="shrink-0 text-[10px] text-gray-400 sm:text-xs">
              {brandGroups.length} thương hiệu
            </span>
          </div>

          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            <button
              type="button"
              onClick={() => setActiveBrand("all")}
              aria-pressed={activeBrand === "all"}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-semibold transition-colors sm:px-4 sm:text-xs ${
                activeBrand === "all"
                  ? "border-pink-600 bg-pink-600 text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-pink-300 hover:text-pink-600"
              }`}
            >
              Tất cả ({products.length})
            </button>

            {brandGroups.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => setActiveBrand(group.id)}
                aria-pressed={activeBrand === group.id}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-semibold transition-colors sm:px-4 sm:text-xs ${
                  activeBrand === group.id
                    ? "border-pink-600 bg-pink-600 text-white"
                    : "border-gray-200 bg-white text-gray-600 hover:border-pink-300 hover:text-pink-600"
                }`}
              >
                {group.name} ({group.products.length})
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="mb-4 flex items-end justify-between gap-2 sm:mb-7">
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-pink-600 sm:text-xs sm:tracking-[0.15em]">
              {selectedGroup ? "Thương hiệu được chọn" : "Danh mục sản phẩm"}
            </p>

            <h2 className="mt-1 break-words text-base font-extrabold leading-snug text-gray-900 sm:text-2xl lg:text-3xl">
              {selectedGroup ? selectedGroup.name : "Tất cả quà tặng"}
            </h2>
          </div>

          <p className="shrink-0 pb-0.5 text-[10px] text-gray-500 sm:text-sm">
            {displayedProducts.length} sản phẩm
          </p>
        </div>

        <div className="space-y-7 sm:space-y-10 lg:space-y-12">
          {displayedGroups.map((group) => (
            <section key={group.id}>
              {activeBrand === "all" && (
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-pink-100 pb-2.5 sm:mb-5 sm:pb-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="h-5 w-1 shrink-0 rounded-full bg-pink-500 sm:h-6" />
                    <h3 className="break-words text-sm font-extrabold leading-snug text-gray-900 sm:text-xl">
                      {group.name}
                    </h3>
                  </div>

                  <span className="shrink-0 rounded-full bg-pink-50 px-2 py-1 text-[9px] font-semibold text-pink-600 sm:px-2.5 sm:text-xs">
                    {group.products.length} sản phẩm
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 min-[400px]:gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5">
                {group.products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
