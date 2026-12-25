import type { AdminOrderStatistics } from "./report-types";

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(value || 0);
}

export function formatMonth(value: string): string {
  const [year, month] = value.split("-");

  if (!year || !month) return value;

  return `T${Number(month)}/${year}`;
}

export function formatDate(value: string): string {
  if (!value) return "";

  const [year, month, day] = value.split("-");

  if (!year || !month || !day) return value;

  return `${day}/${month}/${year}`;
}

export function getOrderStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    cho_xu_ly: "Chờ xử lý",
    da_xac_nhan: "Đã xác nhận",
    dang_giao: "Đang giao",
    giao_thanh_cong: "Giao thành công",
    da_huy: "Đã hủy",
    tu_choi: "Từ chối",
    giao_that_bai: "Giao thất bại",
  };

  return labels[status] || status;
}

export function getOrderStatusColor(status: string): string {
  const colors: Record<string, string> = {
    cho_xu_ly: "bg-amber-400",
    da_xac_nhan: "bg-blue-500",
    dang_giao: "bg-indigo-500",
    giao_thanh_cong: "bg-emerald-500",
    da_huy: "bg-rose-500",
    tu_choi: "bg-slate-500",
    giao_that_bai: "bg-orange-500",
  };

  return colors[status] || "bg-slate-400";
}

export function getOrderTotal(statistics: AdminOrderStatistics[]): number {
  return statistics.reduce((total, item) => total + item.so_luong, 0);
}
