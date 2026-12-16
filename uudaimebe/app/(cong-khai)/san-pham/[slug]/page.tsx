import { Suspense } from "react";
import { notFound } from "next/navigation";

import ProductDetail from "./components/ProductDetail";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function ProductDetailContent({ params }: PageProps) {
  const { slug } = await params;

  if (!slug?.trim()) {
    notFound();
  }

  return <ProductDetail slug={slug} />;
}

function ProductDetailLoading() {
  return (
    <main className="min-h-screen animate-pulse bg-[#fffafd]">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="aspect-square rounded-2xl bg-gray-200" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 rounded-lg bg-gray-200" />
            <div className="h-5 w-1/2 rounded-lg bg-gray-200" />
            <div className="h-24 rounded-lg bg-gray-200" />
            <div className="h-12 w-40 rounded-lg bg-gray-200" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductDetailPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ProductDetailLoading />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
