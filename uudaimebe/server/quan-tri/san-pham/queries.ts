import "server-only";

import {
  ensureAdmin,
  getPagination,
  getSearchValue,
  queryRows,
  queryOne,
} from "../shared";

import type { AdminProduct } from "./types";

export async function getAdminProducts(
  options: {
    search?: string;
    trangThai?: boolean;
    page?: number;
    limit?: number;
  } = {},
) {
  await ensureAdmin();

  const { page, limit, offset } = getPagination(options.page, options.limit);

  const search = getSearchValue(options.search);

  const conditions: string[] = [];
  const values: unknown[] = [];

  if (search) {
    values.push(`%${search}%`);

    conditions.push(
      `(ten_san_pham ILIKE $${values.length}
        OR thuong_hieu ILIKE $${values.length}
        OR slug ILIKE $${values.length})`,
    );
  }

  if (typeof options.trangThai === "boolean") {
    values.push(options.trangThai);
    conditions.push(`trang_thai = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const count = await queryOne<{ total: number }>(
    `
      SELECT COUNT(*)::int AS total
      FROM san_pham
      ${where}
    `,
    values,
  );

  const rows = await queryRows<AdminProduct>(
    `
      SELECT
        id,
        ten_san_pham,
        mo_ta,
        anh_san_pham,
        trang_thai,
        slug,
        don_vi_tinh,
        thuong_hieu,
        anh_phu,
        gia_niem_yet,
        ngay_tao,
        ngay_cap_nhat
      FROM san_pham
      ${where}
      ORDER BY ngay_tao DESC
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

export async function getAdminProductById(id: string) {
  await ensureAdmin();

  return queryOne<AdminProduct>(
    `
      SELECT
        id,
        ten_san_pham,
        mo_ta,
        anh_san_pham,
        trang_thai,
        slug,
        don_vi_tinh,
        thuong_hieu,
        anh_phu,
        gia_niem_yet,
        ngay_tao,
        ngay_cap_nhat
      FROM san_pham
      WHERE id = $1
      LIMIT 1
    `,
    [id],
  );
}
