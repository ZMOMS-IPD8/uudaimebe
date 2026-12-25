export function formatMemberDate(value: string | Date | null | undefined) {
  if (!value) return "Chưa cập nhật";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Chưa cập nhật";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatMemberDateTime(value: string | Date | null | undefined) {
  if (!value) return "Chưa cập nhật";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Chưa cập nhật";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getMemberType(value: string | null | undefined) {
  if (value === "me_bau") return "Mẹ bầu";
  if (value === "me_bim") return "Mẹ bỉm";
  return "Chưa phân loại";
}

export function getMemberStatus(value: boolean) {
  return value ? "Đang hoạt động" : "Đã khóa";
}

export function getInitials(value: string | null | undefined) {
  if (!value?.trim()) return "TV";

  const words = value.trim().split(/\s+/);

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function formatMemberPhone(value: string | null | undefined) {
  return value?.trim() || "Chưa cập nhật";
}

export function getMemberCardStatus(value: string) {
  if (value === "da_kich_hoat") return "Đã kích hoạt";
  if (value === "chua_kich_hoat") return "Chưa kích hoạt";
  if (value === "da_huy") return "Đã hủy";
  return value || "Không xác định";
}
