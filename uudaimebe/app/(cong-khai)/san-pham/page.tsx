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
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-8 h-10 w-64 animate-pulse rounded-lg bg-gray-200" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-200"
            />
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
