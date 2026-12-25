import AdminDataTable from "@/app/quan-tri/(protected)/components/common/AdminDataTable";

import type { AdminDeliveryOrder } from "./delivery-order-types";
import DeliveryOrderTableRow from "./DeliveryOrderTableRow";

type Props = {
  orders: AdminDeliveryOrder[];
  loading?: boolean;
};

const columns = [
  { key: "order", label: "Mã đơn" },
  { key: "member", label: "Thành viên" },
  { key: "address", label: "Địa chỉ giao hàng" },
  { key: "status", label: "Trạng thái" },
  { key: "shipping", label: "Vận chuyển" },
  { key: "action", label: "Thao tác", align: "right" as const },
];

export default function DeliveryOrderTable({ orders, loading = false }: Props) {
  return (
    <AdminDataTable
      columns={columns}
      loading={loading}
      empty={!loading && orders.length === 0}
      emptyTitle="Chưa có đơn giao hàng"
      emptyDescription="Không tìm thấy đơn hàng phù hợp với điều kiện lọc."
      minWidth="1100px"
    >
      {orders.map((order) => (
        <DeliveryOrderTableRow key={order.id} order={order} />
      ))}
    </AdminDataTable>
  );
}
