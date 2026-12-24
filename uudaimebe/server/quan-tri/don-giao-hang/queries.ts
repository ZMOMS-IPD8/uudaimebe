import "server-only";

import {
  ensureAdmin,
  getPagination,
  getSearchValue,
  queryRows,
  queryOne,
} from "../shared";

import type { AdminDeliveryOrder, AdminDeliveryOrderFilters } from "./types";

export async function getAdminDeliveryOrders(
  filters: AdminDeliveryOrderFilters = {},
) {
  await ensureAdmin();

  const { page, limit, offset } = getPagination(filters.page, filters.limit);
  const search = getSearchValue(filters.search);

  const conditions: string[] = [];
  const values: unknown[] = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(
      `(d.ma_don_giao ILIKE $${values.length} OR d.ten_nguoi_nhan ILIKE $${values.length} OR d.so_dien_thoai_nhan ILIKE $${values.length} OR tk.ho_ten ILIKE $${values.length})`,
    );
  }

  if (filters.trangThai) {
    values.push(filters.trangThai);
    conditions.push(`d.trang_thai = $${values.length}`);
  }

  if (filters.tuNgay) {
    values.push(filters.tuNgay);
    conditions.push(`d.ngay_tao >= $${values.length}::date`);
  }

  if (filters.denNgay) {
    values.push(filters.denNgay);
    conditions.push(
      `d.ngay_tao < ($${values.length}::date + INTERVAL '1 day')`,
    );
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const count = await queryOne<{ total: number }>(
    `
      SELECT COUNT(*)::int AS total
      FROM don_giao_hang d
      INNER JOIN thanh_vien tv ON tv.id = d.thanh_vien_id
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      ${where}
    `,
    values,
  );

  const rows = await queryRows<AdminDeliveryOrder>(
    `
      SELECT
        d.*,
        tk.ho_ten AS ten_thanh_vien,
        tk.so_dien_thoai AS so_dien_thoai_thanh_vien
      FROM don_giao_hang d
      INNER JOIN thanh_vien tv ON tv.id = d.thanh_vien_id
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      ${where}
      ORDER BY d.ngay_tao DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    [...values, limit, offset],
  );

  return {
    rows,
    page,
    limit,
    total: count?.total ?? 0,
    totalPages: Math.ceil((count?.total ?? 0) / limit),
  };
}

export async function getAdminDeliveryOrderById(id: string) {
  await ensureAdmin();

  const order = await queryOne<AdminDeliveryOrder>(
    `
      SELECT
        d.*,
        tk.ho_ten AS ten_thanh_vien,
        tk.so_dien_thoai AS so_dien_thoai_thanh_vien
      FROM don_giao_hang d
      INNER JOIN thanh_vien tv ON tv.id = d.thanh_vien_id
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      WHERE d.id = $1
      LIMIT 1
    `,
    [id],
  );

  if (!order) return null;

  const details = await queryRows(
    `
      SELECT *
      FROM chi_tiet_don_giao_hang
      WHERE don_giao_hang_id = $1
      ORDER BY ngay_tao ASC
    `,
    [id],
  );

  return { ...order, chi_tiet: details };
}
