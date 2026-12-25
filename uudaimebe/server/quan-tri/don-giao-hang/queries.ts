import "server-only";

import {
  ensureAdmin,
  getPagination,
  getSearchValue,
  queryRows,
  queryOne,
} from "../shared";

import type {
  AdminDeliveryOrder,
  AdminDeliveryOrderDetail,
  AdminDeliveryOrderFilters,
  AdminDeliveryOrderWithDetails,
  DeliveryOrderStatus,
} from "./types";

const DELIVERY_ORDER_STATUSES: DeliveryOrderStatus[] = [
  "cho_xu_ly",
  "da_xac_nhan",
  "dang_giao",
  "giao_thanh_cong",
  "da_huy",
  "tu_choi",
];

function validateDate(value?: string) {
  if (!value) return undefined;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("Ngày lọc không hợp lệ.");
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error("Ngày lọc không hợp lệ.");
  }

  return value;
}

function buildOrderConditions(filters: AdminDeliveryOrderFilters = {}) {
  const conditions: string[] = [];
  const values: unknown[] = [];

  const search = getSearchValue(filters.search);

  if (search) {
    values.push(`%${search}%`);
    const index = values.length;

    conditions.push(`
      (
        d.ma_don_giao ILIKE $${index}
        OR d.ten_nguoi_nhan ILIKE $${index}
        OR d.so_dien_thoai_nhan ILIKE $${index}
        OR d.ma_van_don ILIKE $${index}
        OR d.don_vi_van_chuyen ILIKE $${index}
        OR tk.ho_ten ILIKE $${index}
        OR tk.so_dien_thoai ILIKE $${index}
      )
    `);
  }

  if (filters.trangThai) {
    if (!DELIVERY_ORDER_STATUSES.includes(filters.trangThai)) {
      throw new Error("Trạng thái đơn hàng không hợp lệ.");
    }

    values.push(filters.trangThai);
    conditions.push(`d.trang_thai = $${values.length}`);
  }

  const tuNgay = validateDate(filters.tuNgay);
  const denNgay = validateDate(filters.denNgay);

  if (tuNgay && denNgay && tuNgay > denNgay) {
    throw new Error("Ngày bắt đầu không được lớn hơn ngày kết thúc.");
  }

  if (tuNgay) {
    values.push(tuNgay);
    conditions.push(`d.ngay_tao >= $${values.length}::date`);
  }

  if (denNgay) {
    values.push(denNgay);
    conditions.push(
      `d.ngay_tao < ($${values.length}::date + INTERVAL '1 day')`,
    );
  }

  return {
    where: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
    values,
  };
}

const ORDER_SELECT = `
  SELECT
    d.*,
    tk.ho_ten AS ten_thanh_vien,
    tk.so_dien_thoai AS so_dien_thoai_thanh_vien
  FROM don_giao_hang d
  INNER JOIN thanh_vien tv
    ON tv.id = d.thanh_vien_id
  INNER JOIN tai_khoan tk
    ON tk.id = tv.tai_khoan_id
`;

export async function getAdminDeliveryOrders(
  filters: AdminDeliveryOrderFilters = {},
) {
  await ensureAdmin();

  const { page, limit, offset } = getPagination(filters.page, filters.limit);

  const { where, values } = buildOrderConditions(filters);

  const count = await queryOne<{ total: number }>(
    `
      SELECT COUNT(*)::int AS total
      FROM don_giao_hang d
      INNER JOIN thanh_vien tv
        ON tv.id = d.thanh_vien_id
      INNER JOIN tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      ${where}
    `,
    values,
  );

  const rows = await queryRows<AdminDeliveryOrder>(
    `
      ${ORDER_SELECT}
      ${where}
      ORDER BY d.ngay_tao DESC, d.id DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    [...values, limit, offset],
  );

  const total = count?.total ?? 0;

  return {
    rows,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getAdminDeliveryOrderById(
  id: string,
): Promise<AdminDeliveryOrderWithDetails | null> {
  await ensureAdmin();

  const order = await queryOne<AdminDeliveryOrder>(
    `
      ${ORDER_SELECT}
      WHERE d.id = $1
      LIMIT 1
    `,
    [id],
  );

  if (!order) return null;

  const details = await queryRows<AdminDeliveryOrderDetail>(
    `
      SELECT
        id,
        don_giao_hang_id,
        quyen_loi_the_thanh_vien_id,
        san_pham_id,
        ma_san_pham_luu,
        ten_san_pham_luu,
        anh_san_pham_luu,
        so_luong,
        ngay_tao
      FROM chi_tiet_don_giao_hang
      WHERE don_giao_hang_id = $1
      ORDER BY ngay_tao ASC, id ASC
    `,
    [id],
  );

  return {
    ...order,
    chi_tiet: details,
  };
}
