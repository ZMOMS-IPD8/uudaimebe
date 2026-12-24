import "server-only";

import {
  ensureAdmin,
  getPagination,
  getSearchValue,
  queryRows,
  queryOne,
} from "../shared";

import type { AdminCardBenefit } from "./types";

export async function getAdminCardBenefits(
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
      `(q.ten_san_pham_luu ILIKE $${values.length} OR tk.ho_ten ILIKE $${values.length} OR tk.so_dien_thoai ILIKE $${values.length})`,
    );
  }

  if (typeof options.trangThai === "boolean") {
    values.push(options.trangThai);
    conditions.push(`q.trang_thai = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const count = await queryOne<{ total: number }>(
    `
      SELECT COUNT(*)::int AS total
      FROM quyen_loi_the_thanh_vien q
      INNER JOIN the_thanh_vien t ON t.id = q.the_thanh_vien_id
      INNER JOIN thanh_vien tv ON tv.id = t.thanh_vien_id
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      ${where}
    `,
    values,
  );

  const rows = await queryRows<AdminCardBenefit>(
    `
      SELECT
        q.*,
        tk.ho_ten AS ten_nguoi_nhan,
        tk.so_dien_thoai,
        COALESCE(t.ten_mau_the_luu, mt.ten_the) AS ten_mau_the
      FROM quyen_loi_the_thanh_vien q
      INNER JOIN the_thanh_vien t ON t.id = q.the_thanh_vien_id
      INNER JOIN thanh_vien tv ON tv.id = t.thanh_vien_id
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      LEFT JOIN mau_the_thanh_vien mt ON mt.id = t.mau_the_id
      ${where}
      ORDER BY q.ngay_tao DESC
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

export async function getAdminCardBenefitById(id: string) {
  await ensureAdmin();

  return queryOne<AdminCardBenefit>(
    `
      SELECT
        q.*,
        tk.ho_ten AS ten_nguoi_nhan,
        tk.so_dien_thoai,
        COALESCE(t.ten_mau_the_luu, mt.ten_the) AS ten_mau_the
      FROM quyen_loi_the_thanh_vien q
      INNER JOIN the_thanh_vien t ON t.id = q.the_thanh_vien_id
      INNER JOIN thanh_vien tv ON tv.id = t.thanh_vien_id
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      LEFT JOIN mau_the_thanh_vien mt ON mt.id = t.mau_the_id
      WHERE q.id = $1
      LIMIT 1
    `,
    [id],
  );
}
