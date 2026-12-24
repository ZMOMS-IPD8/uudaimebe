import "server-only";

import {
  ensureAdmin,
  getPagination,
  getSearchValue,
  queryRows,
  queryOne,
} from "../shared";

import type { AdminMemberCard, AdminMemberCardFilters } from "./types";

export async function getAdminMemberCards(
  filters: AdminMemberCardFilters = {},
) {
  await ensureAdmin();

  const { page, limit, offset } = getPagination(filters.page, filters.limit);
  const search = getSearchValue(filters.search);

  const conditions: string[] = [];
  const values: unknown[] = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(
      `(tk.ho_ten ILIKE $${values.length} OR tk.so_dien_thoai ILIKE $${values.length} OR mt.ten_the ILIKE $${values.length})`,
    );
  }

  if (filters.trangThai) {
    values.push(filters.trangThai);
    conditions.push(`tt.trang_thai = $${values.length}`);
  }

  if (filters.mauTheId) {
    values.push(filters.mauTheId);
    conditions.push(`tt.mau_the_id = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const count = await queryOne<{ total: number }>(
    `
      SELECT COUNT(*)::int AS total
      FROM the_thanh_vien tt
      INNER JOIN thanh_vien tv ON tv.id = tt.thanh_vien_id
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      LEFT JOIN mau_the_thanh_vien mt ON mt.id = tt.mau_the_id
      ${where}
    `,
    values,
  );

  const rows = await queryRows<AdminMemberCard>(
    `
      SELECT
        tt.id,
        tt.thanh_vien_id,
        tt.mau_the_id,
        tt.ten_mau_the_luu,
        tt.trang_thai,
        tt.ngay_kich_hoat,
        tt.ngay_tao,
        tt.nguoi_kich_hoat_id,
        tk.ho_ten,
        tk.so_dien_thoai,
        mt.ten_the,
        mt.ma_the,
        nv.ho_ten AS ten_nguoi_kich_hoat
      FROM the_thanh_vien tt
      INNER JOIN thanh_vien tv ON tv.id = tt.thanh_vien_id
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      LEFT JOIN mau_the_thanh_vien mt ON mt.id = tt.mau_the_id
      LEFT JOIN tai_khoan nv ON nv.id = tt.nguoi_kich_hoat_id
      ${where}
      ORDER BY tt.ngay_tao DESC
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

export async function getAdminMemberCardById(id: string) {
  await ensureAdmin();

  return queryOne<AdminMemberCard>(
    `
      SELECT
        tt.id,
        tt.thanh_vien_id,
        tt.mau_the_id,
        tt.ten_mau_the_luu,
        tt.trang_thai,
        tt.ngay_kich_hoat,
        tt.ngay_tao,
        tt.nguoi_kich_hoat_id,
        tk.ho_ten,
        tk.so_dien_thoai,
        mt.ten_the,
        mt.ma_the,
        nv.ho_ten AS ten_nguoi_kich_hoat
      FROM the_thanh_vien tt
      INNER JOIN thanh_vien tv ON tv.id = tt.thanh_vien_id
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      LEFT JOIN mau_the_thanh_vien mt ON mt.id = tt.mau_the_id
      LEFT JOIN tai_khoan nv ON nv.id = tt.nguoi_kich_hoat_id
      WHERE tt.id = $1
      LIMIT 1
    `,
    [id],
  );
}
