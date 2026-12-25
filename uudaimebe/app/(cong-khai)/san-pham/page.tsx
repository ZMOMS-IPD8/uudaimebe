import { Suspense } from "react";

import { layTatCaSanPham } from "@/server/cong-khai/san-pham";
import ProductCatalog from "./components/ProductCatalog";

async function SanPhamContent() {
  const products = await layTatCaSanPham();

  return <ProductCatalog products={products} />;
}

function SanPhamLoading() {
  return (
    <main className="min-h-screen bg-[#fffafd]">
      <div className="border-b border-pink-100 bg-[#fff5f9]">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
          <div className="mb-3 h-3 w-28 animate-pulse rounded bg-pink-100" />
          <div className="h-8 w-64 max-w-full animate-pulse rounded-lg bg-gray-200 sm:h-10 sm:w-96" />
          <div className="mt-3 h-4 w-52 max-w-full animate-pulse rounded bg-gray-100" />
          <div className="mt-4 flex gap-2">
            <div className="h-7 w-24 animate-pulse rounded-full bg-gray-200" />
            <div className="h-7 w-28 animate-pulse rounded-full bg-gray-200" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8">
        <div className="mb-4 h-5 w-32 animate-pulse rounded bg-gray-200" />

        <div className="grid grid-cols-2 gap-2.5 min-[400px]:gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-pink-100 bg-white"
            >
              <div className="aspect-square animate-pulse bg-gray-100" />
              <div className="space-y-2 p-2.5 sm:p-3.5">
                <div className="h-3 w-1/3 animate-pulse rounded bg-gray-100" />
                <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function SanPhamPage() {
  return (
    <Suspense fallback={<SanPhamLoading />}>
      <SanPhamContent />
    </Suspense>
  );
}
