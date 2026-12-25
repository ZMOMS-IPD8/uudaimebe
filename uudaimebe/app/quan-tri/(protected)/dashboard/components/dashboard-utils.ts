export function formatNumber(value: number | null | undefined) {
  return new Intl.NumberFormat("vi-VN").format(value ?? 0);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "--";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getMemberType(value: string | null) {
  if (value === "me_bau") return "Mẹ bầu";
  if (value === "me_bim") return "Mẹ bỉm";

  return "Chưa phân loại";
}

export function getOrderStatus(value: string) {
  const statuses: Record<string, { label: string; className: string }> = {
    cho_xu_ly: {
      label: "Chờ xử lý",
      className: "bg-amber-50 text-amber-700",
    },
    da_xac_nhan: {
      label: "Đã xác nhận",
      className: "bg-blue-50 text-blue-700",
    },
    dang_giao: {
      label: "Đang giao",
      className: "bg-indigo-50 text-indigo-700",
    },
    giao_thanh_cong: {
      label: "Giao thành công",
      className: "bg-emerald-50 text-emerald-700",
    },
    da_huy: {
      label: "Đã hủy",
      className: "bg-rose-50 text-rose-700",
    },
    tu_choi: {
      label: "Từ chối",
      className: "bg-slate-100 text-slate-600",
    },
  };

  return (
    statuses[value] ?? {
      label: value || "Không xác định",
      className: "bg-slate-100 text-slate-600",
    }
  );
}
