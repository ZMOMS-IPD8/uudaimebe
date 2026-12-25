import type { TemplateStatusFilter } from "./card-template-types";

export function formatCurrency(value: string | number | null | undefined) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) return "0 ₫";

  return `${new Intl.NumberFormat("vi-VN").format(amount)} ₫`;
}

export function formatDate(value: string | null | undefined) {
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

export function getStatusParam(status: TemplateStatusFilter) {
  if (status === "active") return "true";
  if (status === "inactive") return "false";
  return "";
}
