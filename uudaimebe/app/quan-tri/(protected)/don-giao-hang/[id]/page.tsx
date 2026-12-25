import { Suspense } from "react";
import { notFound } from "next/navigation";

import { getAdminDeliveryOrderById } from "@/server/quan-tri";
import AdminDeliveryOrderDetail from "./components/AdminDeliveryOrderDetail";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

function DeliveryOrderLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-64 rounded-lg bg-slate-200" />
      <div className="h-32 rounded-2xl bg-slate-100" />
      <div className="h-64 rounded-2xl bg-slate-100" />
      <div className="h-48 rounded-2xl bg-slate-100" />
    </div>
  );
}

async function DeliveryOrderContent({ params }: Props) {
  const { id } = await params;

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(id)) {
    notFound();
  }

  const order = await getAdminDeliveryOrderById(id);

  if (!order) {
    notFound();
  }

  return <AdminDeliveryOrderDetail initialOrder={order} />;
}

export default function DeliveryOrderDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<DeliveryOrderLoading />}>
      <DeliveryOrderContent params={params} />
    </Suspense>
  );
}
