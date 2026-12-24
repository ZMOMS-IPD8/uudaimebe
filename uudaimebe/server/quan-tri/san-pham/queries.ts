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
      `(ten_san_pham ILIKE $${values.length} OR thuong_hieu ILIKE $${values.length} OR slug ILIKE $${values.length})`,
    );
  }

  if (typeof options.trangThai === "boolean") {
    values.push(options.trangThai);
    conditions.push(`trang_thai = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const count = await queryOne<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM san_pham ${where}`,
    values,
  );

  const rows = await queryRows<AdminProduct>(
    `
      SELECT *
      FROM san_pham
      ${where}
      ORDER BY ngay_tao DESC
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

export async function getAdminProductById(id: string) {
  await ensureAdmin();

  return queryOne<AdminProduct>(
    `SELECT * FROM san_pham WHERE id = $1 LIMIT 1`,
    [id],
  );
}
