export function formatNumber(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(value || 0);
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(
  value: string | Date | null | undefined,
): string {
  if (!value) return "—";

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function getMemberCardStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    chua_kich_hoat: "Chưa kích hoạt",
    da_kich_hoat: "Đã kích hoạt",
    da_huy: "Đã hủy",
  };

  return labels[status] || "Không xác định";
}

export function getMemberCardStatusStyle(status: string): string {
  const styles: Record<string, string> = {
    chua_kich_hoat: "bg-amber-50 text-amber-700 ring-amber-200",

    da_kich_hoat: "bg-emerald-50 text-emerald-700 ring-emerald-200",

    da_huy: "bg-rose-50 text-rose-700 ring-rose-200",
  };

  return styles[status] || "bg-slate-100 text-slate-600 ring-slate-200";
}

export function getMemberCardTemplateName(card: {
  ten_mau_the_luu: string | null;
  ten_the: string | null;
}): string {
  return card.ten_mau_the_luu || card.ten_the || "Mẫu thẻ không xác định";
}
