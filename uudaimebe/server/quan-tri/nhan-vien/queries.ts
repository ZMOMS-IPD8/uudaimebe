import "server-only";

import {
  ensureAdmin,
  getPagination,
  getSearchValue,
  queryRows,
  queryOne,
} from "../shared";

import type { AdminStaff, AdminStaffFilters } from "./types";

export async function getAdminStaff(filters: AdminStaffFilters = {}) {
  await ensureAdmin();

  const { page, limit, offset } = getPagination(filters.page, filters.limit);
  const search = getSearchValue(filters.search);

  const conditions = ["tk.vai_tro = 'nhan_vien'"];
  const values: unknown[] = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(
      `(tk.ho_ten ILIKE $${values.length} OR tk.so_dien_thoai ILIKE $${values.length} OR tk.email ILIKE $${values.length})`,
    );
  }

  if (typeof filters.trangThai === "boolean") {
    values.push(filters.trangThai);
    conditions.push(`tk.trang_thai = $${values.length}`);
  }

  const where = `WHERE ${conditions.join(" AND ")}`;

  const count = await queryOne<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM tai_khoan tk ${where}`,
    values,
  );

  const rows = await queryRows<AdminStaff>(
    `
      SELECT
        tk.id,
        tk.ho_ten,
        tk.email,
        tk.so_dien_thoai,
        tk.vai_tro,
        tk.trang_thai,
        tk.ngay_tao,
        tk.ngay_cap_nhat,
        (
          SELECT COUNT(*)::int
          FROM thanh_vien tv
          WHERE tv.nhan_vien_phu_trach_id = tk.id
        ) AS tong_thanh_vien_phu_trach,
        (
          SELECT COUNT(*)::int
          FROM the_thanh_vien tt
          WHERE tt.nguoi_kich_hoat_id = tk.id
        ) AS tong_the_da_kich_hoat
      FROM tai_khoan tk
      ${where}
      ORDER BY tk.ngay_tao DESC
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

export async function getAdminStaffById(id: string) {
  await ensureAdmin();

  return queryOne<AdminStaff>(
    `
      SELECT
        tk.id,
        tk.ho_ten,
        tk.email,
        tk.so_dien_thoai,
        tk.vai_tro,
        tk.trang_thai,
        tk.ngay_tao,
        tk.ngay_cap_nhat,
        (
          SELECT COUNT(*)::int
          FROM thanh_vien tv
          WHERE tv.nhan_vien_phu_trach_id = tk.id
        ) AS tong_thanh_vien_phu_trach,
        (
          SELECT COUNT(*)::int
          FROM the_thanh_vien tt
          WHERE tt.nguoi_kich_hoat_id = tk.id
        ) AS tong_the_da_kich_hoat
      FROM tai_khoan tk
      WHERE tk.id = $1 AND tk.vai_tro = 'nhan_vien'
      LIMIT 1
    `,
    [id],
  );
}

export async function getAdminStaffMembers(staffId: string) {
  await ensureAdmin();

  return queryRows(
    `
      SELECT
        tv.id,
        tk.ho_ten,
        tk.so_dien_thoai,
        tv.loai_thanh_vien,
        tv.ngay_tao
      FROM thanh_vien tv
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      WHERE tv.nhan_vien_phu_trach_id = $1
      ORDER BY tv.ngay_tao DESC
    `,
    [staffId],
  );
}
