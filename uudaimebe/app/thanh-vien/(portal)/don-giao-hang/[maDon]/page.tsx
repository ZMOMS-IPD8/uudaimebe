import { Suspense } from "react";
import OrderDetailContent from "./components/OrderDetailContent";

type PageProps = {
  params: Promise<{
    maDon: string;
  }>;
};

function OrderDetailSkeleton() {
  return (
    <main className="min-h-full animate-pulse space-y-6">
      <div>
        <div className="h-4 w-40 rounded bg-gray-200" />
        <div className="mt-5 h-8 w-56 rounded bg-gray-200" />
        <div className="mt-3 h-4 w-44 rounded bg-gray-100" />
      </div>

      <div className="rounded-2xl border border-[#e7e7ec] bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-gray-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-36 rounded bg-gray-200" />
            <div className="h-3 w-64 max-w-full rounded bg-gray-100" />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-[#e7e7ec] bg-white p-6"
            >
              <div className="h-5 w-40 rounded bg-gray-200" />
              <div className="mt-6 space-y-4">
                {[1, 2, 3].map((line) => (
                  <div key={line} className="h-12 rounded bg-gray-100" />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-[#e7e7ec] bg-white p-6">
            <div className="h-5 w-40 rounded bg-gray-200" />
            <div className="mt-6 space-y-6">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="h-10 rounded bg-gray-100" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function MemberDeliveryOrderDetailPage({ params }: PageProps) {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
