import type {
  DeliveryOrderStatus,
  AdminDeliveryOrder,
} from "./delivery-order-types";

export function formatDeliveryDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatDeliveryDateTime(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDeliveryNumber(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value);
}

export function getDeliveryStatusLabel(status: DeliveryOrderStatus) {
  const labels: Record<DeliveryOrderStatus, string> = {
    cho_xu_ly: "Chờ xử lý",
    da_xac_nhan: "Đã xác nhận",
    dang_giao: "Đang giao",
    giao_thanh_cong: "Giao thành công",
    da_huy: "Đã hủy",
    tu_choi: "Từ chối",
  };

  return labels[status];
}

export function getDeliveryStatusStyle(status: DeliveryOrderStatus) {
  const styles: Record<DeliveryOrderStatus, string> = {
    cho_xu_ly: "bg-amber-50 text-amber-700 ring-amber-200",
    da_xac_nhan: "bg-blue-50 text-blue-700 ring-blue-200",
    dang_giao: "bg-violet-50 text-violet-700 ring-violet-200",
    giao_thanh_cong: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    da_huy: "bg-rose-50 text-rose-700 ring-rose-200",
    tu_choi: "bg-slate-100 text-slate-600 ring-slate-200",
  };

  return styles[status];
}

export function getDeliveryReceiverAddress(
  order: Pick<
    AdminDeliveryOrder,
    "dia_chi_cu_the" | "chi_tiet_dia_chi" | "phuong_xa" | "tinh_thanh"
  >,
) {
  return [
    order.chi_tiet_dia_chi,
    order.dia_chi_cu_the,
    order.phuong_xa,
    order.tinh_thanh,
  ]
    .filter(Boolean)
    .join(", ");
}

export function getDeliveryOrderStats(orders: AdminDeliveryOrder[]) {
  return {
    tongDon: orders.length,
    choXuLy: orders.filter((item) => item.trang_thai === "cho_xu_ly").length,
    daXacNhan: orders.filter((item) => item.trang_thai === "da_xac_nhan")
      .length,
    dangGiao: orders.filter((item) => item.trang_thai === "dang_giao").length,
    daKetThuc: orders.filter((item) =>
      ["giao_thanh_cong", "da_huy", "tu_choi"].includes(item.trang_thai),
    ).length,
  };
}
