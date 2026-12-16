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
  const brandGroups = groupProductsByBrand(products);
  const [activeBrand, setActiveBrand] = useState("all");

  const selectedGroup = brandGroups.find((group) => group.id === activeBrand);

  const displayedGroups = selectedGroup ? [selectedGroup] : brandGroups;

  const displayedProducts = selectedGroup ? selectedGroup.products : products;

  if (products.length === 0) {
    return <ProductEmpty />;
  }

  return (
    <main className="min-h-screen bg-[#fffafd]">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#fff0f6] via-white to-[#fff7fb]">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-pink-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-rose-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-pink-200 bg-white/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-pink-600">
              Cộng Đồng Bầu
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              Tất cả quà tặng
              <span className="mt-1 block text-pink-600">
                Dành cho mẹ và bé
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-gray-600 sm:text-base">
              Khám phá các sản phẩm quà tặng từ những thương hiệu đồng hành cùng
              Cộng Đồng Bầu trong hành trình chăm sóc mẹ và bé.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-pink-100 bg-white px-4 py-3 shadow-sm">
                <p className="text-2xl font-extrabold text-pink-600">
                  {products.length}
                </p>
                <p className="text-xs font-medium text-gray-500">Sản phẩm</p>
              </div>

              <div className="rounded-xl border border-pink-100 bg-white px-4 py-3 shadow-sm">
                <p className="text-2xl font-extrabold text-pink-600">
                  {brandGroups.length}
                </p>
                <p className="text-xs font-medium text-gray-500">Thương hiệu</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sticky top-0 z-30 border-b border-pink-100 bg-white/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="mb-3">
            <h2 className="text-sm font-extrabold text-gray-800">
              Khám phá theo thương hiệu
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Chọn thương hiệu để xem các sản phẩm tương ứng
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setActiveBrand("all")}
              aria-pressed={activeBrand === "all"}
              className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition sm:text-sm ${
                activeBrand === "all"
                  ? "border-pink-600 bg-pink-600 text-white shadow-sm"
                  : "border-pink-100 bg-white text-gray-700 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
              }`}
            >
              <span>Tất cả thương hiệu</span>
              <span className="shrink-0 opacity-80">{products.length}</span>
            </button>

            {brandGroups.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => setActiveBrand(group.id)}
                aria-pressed={activeBrand === group.id}
                className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition sm:text-sm ${
                  activeBrand === group.id
                    ? "border-pink-600 bg-pink-600 text-white shadow-sm"
                    : "border-pink-100 bg-white text-gray-700 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
                }`}
              >
                <span className="min-w-0 truncate">{group.name}</span>
                <span className="shrink-0 opacity-80">
                  {group.products.length}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-pink-600">
              {selectedGroup ? "Thương hiệu được chọn" : "Khám phá danh mục"}
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              {selectedGroup ? selectedGroup.name : "Tất cả quà tặng"}
            </h2>
          </div>

          <p className="text-sm text-gray-500">
            {displayedProducts.length} sản phẩm
          </p>
        </div>

        <div className="space-y-12">
          {displayedGroups.map((group) => (
            <section key={group.id}>
              {activeBrand === "all" && (
                <div className="mb-5 flex items-center justify-between gap-3 border-b border-pink-100 pb-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="h-7 w-1 shrink-0 rounded-full bg-pink-500" />
                    <h3 className="truncate text-xl font-extrabold text-gray-900 sm:text-2xl">
                      {group.name}
                    </h3>
                  </div>

                  <span className="shrink-0 rounded-full bg-pink-50 px-3 py-1.5 text-xs font-bold text-pink-600">
                    {group.products.length} sản phẩm
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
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
