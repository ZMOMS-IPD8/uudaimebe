import { Suspense } from "react";

import ProductDetail from "../components/ProductDetail";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function ProductDetailContent({ params }: Props) {
  const { id } = await params;

  return <ProductDetail id={id} />;
}

function LoadingFallback() {
  return (
    <div className="flex min-h-64 items-center justify-center">
      <div className="text-sm text-slate-500">
        Đang tải thông tin sản phẩm...
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
