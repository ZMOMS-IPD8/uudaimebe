import "server-only";

import {
  ensureAdmin,
  getPagination,
  getSearchValue,
  queryRows,
  queryOne,
} from "../shared";

import type { AdminSystemLog, AdminSystemLogFilters } from "./types";

export async function getAdminSystemLogs(filters: AdminSystemLogFilters = {}) {
  await ensureAdmin();

  const { page, limit, offset } = getPagination(filters.page, filters.limit);
  const search = getSearchValue(filters.search);

  const conditions: string[] = [];
  const values: unknown[] = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(
      `(nk.hanh_dong ILIKE $${values.length} OR nk.loai_doi_tuong ILIKE $${values.length} OR tk.ho_ten ILIKE $${values.length})`,
    );
  }

  if (filters.hanhDong) {
    values.push(filters.hanhDong);
    conditions.push(`nk.hanh_dong = $${values.length}`);
  }

  if (filters.loaiDoiTuong) {
    values.push(filters.loaiDoiTuong);
    conditions.push(`nk.loai_doi_tuong = $${values.length}`);
  }

  if (filters.nguoiThucHienId) {
    values.push(filters.nguoiThucHienId);
    conditions.push(`nk.nguoi_thuc_hien_id = $${values.length}`);
  }

  if (filters.tuNgay) {
    values.push(filters.tuNgay);
    conditions.push(`nk.ngay_tao >= $${values.length}::date`);
  }

  if (filters.denNgay) {
    values.push(filters.denNgay);
    conditions.push(
      `nk.ngay_tao < ($${values.length}::date + INTERVAL '1 day')`,
    );
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const count = await queryOne<{ total: number }>(
    `
      SELECT COUNT(*)::int AS total
      FROM nhat_ky_he_thong nk
      LEFT JOIN tai_khoan tk ON tk.id = nk.nguoi_thuc_hien_id
      ${where}
    `,
    values,
  );

  const rows = await queryRows<AdminSystemLog>(
    `
      SELECT
        nk.*,
        tk.ho_ten AS ten_nguoi_thuc_hien
      FROM nhat_ky_he_thong nk
      LEFT JOIN tai_khoan tk ON tk.id = nk.nguoi_thuc_hien_id
      ${where}
      ORDER BY nk.ngay_tao DESC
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

export async function getAdminSystemLogById(id: number) {
  await ensureAdmin();

  return queryOne<AdminSystemLog>(
    `
      SELECT
        nk.*,
        tk.ho_ten AS ten_nguoi_thuc_hien
      FROM nhat_ky_he_thong nk
      LEFT JOIN tai_khoan tk ON tk.id = nk.nguoi_thuc_hien_id
      WHERE nk.id = $1
      LIMIT 1
    `,
    [id],
  );
}
