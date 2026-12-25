import AdminStatCard from "@/app/quan-tri/(protected)/components/common/AdminStatCard";
import type { AdminDeliveryOrder } from "./delivery-order-types";
import { getDeliveryOrderStats } from "./delivery-order-utils";

type Props = {
  orders: AdminDeliveryOrder[];
  loading?: boolean;
};

function Icon({ type }: { type: "all" | "pending" | "shipping" | "done" }) {
  const paths = {
    all: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M8 9h8M8 13h8M8 17h4" />
      </>
    ),
    pending: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    shipping: (
      <>
        <path d="M3 7h11v11H3zM14 11h4l3 4v3h-7z" />
        <circle cx="7.5" cy="18" r="1.5" />
        <circle cx="17.5" cy="18" r="1.5" />
      </>
    ),
    done: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      {paths[type]}
    </svg>
  );
}

export default function DeliveryOrderStats({ orders, loading = false }: Props) {
  const stats = getDeliveryOrderStats(orders);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard
        title="Đơn trong trang"
        value={stats.tongDon}
        description="Số đơn đang hiển thị"
        icon={<Icon type="all" />}
        loading={loading}
      />
      <AdminStatCard
        title="Chờ xử lý"
        value={stats.choXuLy}
        description="Trong dữ liệu đang hiển thị"
        icon={<Icon type="pending" />}
        loading={loading}
      />
      <AdminStatCard
        title="Đang giao"
        value={stats.dangGiao}
        description="Trong dữ liệu đang hiển thị"
        icon={<Icon type="shipping" />}
        loading={loading}
      />
      <AdminStatCard
        title="Đã kết thúc"
        value={stats.daKetThuc}
        description="Đã giao, đã hủy hoặc từ chối"
        icon={<Icon type="done" />}
        loading={loading}
      />
    </div>
  );
}
