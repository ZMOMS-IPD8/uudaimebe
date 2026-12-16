"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  const [expanded, setExpanded] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(true);

  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  const selectedGroup = brandGroups.find((group) => group.id === activeBrand);
  const displayedGroups = selectedGroup ? [selectedGroup] : brandGroups;
  const displayedProducts = selectedGroup ? selectedGroup.products : products;
  const activeBrandName = selectedGroup?.name || "Tất cả thương hiệu";

  const handleScroll = useCallback(() => {
    if (ticking.current) return;

    ticking.current = true;

    window.requestAnimationFrame(() => {
      const currentScrollY = window.scrollY;
      const difference = currentScrollY - lastScrollY.current;

      if (currentScrollY < 100) {
        setExpanded(true);
      } else if (difference > 6) {
        setExpanded(false);
      } else if (difference < -6) {
        setExpanded(true);
      }

      lastScrollY.current = currentScrollY;
      ticking.current = false;
    });
  }, []);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [handleScroll]);

  const handleSelectBrand = (brandId: string) => {
    setActiveBrand(brandId);
    setExpanded(false);
    setIsFilterOpen(false);
  };

  if (products.length === 0) {
    return <ProductEmpty />;
  }

  return (
    <main className="min-h-screen bg-[#fffafd]">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#fff0f6] via-white to-[#fff7fb]">
        <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-pink-100/60 blur-3xl sm:h-72 sm:w-72" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-rose-100/50 blur-3xl sm:h-64 sm:w-64" />

        <div className="relative mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1 w-7 rounded-full bg-pink-500" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-pink-600">
                Cộng Đồng Bầu
              </span>
            </div>

            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl">
              Quà tặng dành cho
              <span className="text-pink-600"> mẹ và bé</span>
            </h1>

            <p className="mt-2 max-w-lg text-xs leading-6 text-gray-600 sm:mt-3 sm:text-sm sm:leading-7">
              Khám phá những sản phẩm từ các thương hiệu đồng hành cùng Cộng
              Đồng Bầu.
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-gray-500 sm:mt-5">
              <span className="rounded-full border border-pink-100 bg-white/80 px-3 py-1.5">
                <span className="font-extrabold text-pink-600">
                  {products.length}
                </span>{" "}
                sản phẩm
              </span>

              <span className="rounded-full border border-pink-100 bg-white/80 px-3 py-1.5">
                <span className="font-extrabold text-pink-600">
                  {brandGroups.length}
                </span>{" "}
                thương hiệu
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="sticky top-0 z-40 border-b border-pink-100 bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between gap-2 transition-all duration-300 ${
              expanded ? "py-2.5 sm:py-3" : "py-1.5 sm:py-2"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-pink-50 text-pink-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <path d="M4 6h16M7 12h10m-7 6h4" strokeLinecap="round" />
                </svg>
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-medium text-gray-400">
                  {expanded ? "Lọc theo thương hiệu" : "Đang xem"}
                </p>
                <p className="truncate text-xs font-extrabold text-gray-900 sm:text-sm">
                  {activeBrandName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsFilterOpen((current) => !current);
                setExpanded(true);
              }}
              aria-expanded={isFilterOpen}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-pink-200 bg-pink-50 px-3 text-xs font-bold text-pink-600 transition hover:bg-pink-100"
            >
              {isFilterOpen ? "Thu gọn" : "Thương hiệu"}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={`h-4 w-4 transition-transform duration-300 ${
                  isFilterOpen ? "rotate-180" : ""
                }`}
              >
                <path
                  d="m6 9 6 6 6-6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div
            className={`grid transition-all duration-300 ease-in-out ${
              isFilterOpen && expanded
                ? "grid-rows-[1fr] pb-3 opacity-100"
                : "grid-rows-[0fr] pb-0 opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => handleSelectBrand("all")}
                  aria-pressed={activeBrand === "all"}
                  className={`flex min-h-10 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-[11px] font-bold transition sm:text-sm ${
                    activeBrand === "all"
                      ? "border-pink-600 bg-pink-600 text-white shadow-sm"
                      : "border-pink-100 bg-white text-gray-700 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
                  }`}
                >
                  <span className="min-w-0">Tất cả thương hiệu</span>
                  <span className="shrink-0 opacity-80">{products.length}</span>
                </button>

                {brandGroups.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => handleSelectBrand(group.id)}
                    aria-pressed={activeBrand === group.id}
                    className={`flex min-h-10 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-[11px] font-bold transition sm:text-sm ${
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
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-3 sm:mb-7">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-pink-600 sm:text-xs">
              {selectedGroup ? "Thương hiệu được chọn" : "Danh mục sản phẩm"}
            </p>

            <h2 className="mt-1 truncate text-lg font-extrabold text-gray-900 sm:text-3xl">
              {selectedGroup ? selectedGroup.name : "Tất cả quà tặng"}
            </h2>
          </div>

          <p className="shrink-0 pb-0.5 text-[11px] text-gray-500 sm:text-sm">
            {displayedProducts.length} sản phẩm
          </p>
        </div>

        <div className="space-y-8 sm:space-y-12">
          {displayedGroups.map((group) => (
            <section key={group.id}>
              {activeBrand === "all" && (
                <div className="mb-4 flex items-center justify-between gap-3 border-b border-pink-100 pb-2.5 sm:mb-5 sm:pb-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="h-5 w-1 shrink-0 rounded-full bg-pink-500 sm:h-7" />
                    <h3 className="truncate text-base font-extrabold text-gray-900 sm:text-2xl">
                      {group.name}
                    </h3>
                  </div>

                  <span className="shrink-0 rounded-full bg-pink-50 px-2.5 py-1 text-[10px] font-bold text-pink-600 sm:px-3 sm:py-1.5 sm:text-xs">
                    {group.products.length} sản phẩm
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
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
