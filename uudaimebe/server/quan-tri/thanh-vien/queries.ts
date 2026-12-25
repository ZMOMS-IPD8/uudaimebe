import "server-only";

import {
  ensureAdmin,
  getPagination,
  getSearchValue,
  queryRows,
  queryOne,
} from "../shared";

import type { AdminMember, AdminMemberCard, AdminMemberFilters } from "./types";

export async function getAdminMembers(filters: AdminMemberFilters = {}) {
  await ensureAdmin();

  const { page, limit, offset } = getPagination(filters.page, filters.limit);
  const search = getSearchValue(filters.search);

  const conditions: string[] = [];
  const values: unknown[] = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(
      `(tk.ho_ten ILIKE $${values.length}
        OR tk.so_dien_thoai ILIKE $${values.length}
        OR tk.email ILIKE $${values.length})`,
    );
  }

  if (filters.loaiThanhVien) {
    values.push(filters.loaiThanhVien);
    conditions.push(`tv.loai_thanh_vien = $${values.length}`);
  }

  if (typeof filters.trangThai === "boolean") {
    values.push(filters.trangThai);
    conditions.push(`tv.trang_thai = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const count = await queryOne<{ total: number }>(
    `
      SELECT COUNT(*)::int AS total
      FROM thanh_vien tv
      INNER JOIN tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      ${where}
    `,
    values,
  );

  const rows = await queryRows<AdminMember>(
    `
      SELECT
        tv.id,
        tv.tai_khoan_id,
        tk.ho_ten,
        tk.email,
        tk.so_dien_thoai,
        tv.loai_thanh_vien,
        tv.ngay_du_sinh,
        tv.ngay_sinh_cua_be,
        tv.tinh_thanh_dang_song,
        tv.ghi_chu,
        tv.trang_thai,
        tv.nhan_vien_phu_trach_id,
        nv.ho_ten AS ten_nhan_vien_phu_trach,
        tv.ngay_tao
      FROM thanh_vien tv
      INNER JOIN tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      LEFT JOIN tai_khoan nv
        ON nv.id = tv.nhan_vien_phu_trach_id
      ${where}
      ORDER BY tv.ngay_tao DESC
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

export async function getAdminMemberById(id: string) {
  await ensureAdmin();

  return queryOne<AdminMember>(
    `
      SELECT
        tv.id,
        tv.tai_khoan_id,
        tk.ho_ten,
        tk.email,
        tk.so_dien_thoai,
        tv.loai_thanh_vien,
        tv.ngay_du_sinh,
        tv.ngay_sinh_cua_be,
        tv.tinh_thanh_dang_song,
        tv.ghi_chu,
        tv.trang_thai,
        tv.nhan_vien_phu_trach_id,
        nv.ho_ten AS ten_nhan_vien_phu_trach,
        tv.ngay_tao
      FROM thanh_vien tv
      INNER JOIN tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      LEFT JOIN tai_khoan nv
        ON nv.id = tv.nhan_vien_phu_trach_id
      WHERE tv.id = $1
      LIMIT 1
    `,
    [id],
  );
}

export async function getAdminCardsByMemberId(memberId: string) {
  await ensureAdmin();

  return queryRows<AdminMemberCard>(
    `
      SELECT
        t.id,
        t.trang_thai,
        t.ngay_kich_hoat,
        t.ngay_tao,
        t.ten_mau_the_luu,
        m.ten_the
      FROM the_thanh_vien t
      LEFT JOIN mau_the_thanh_vien m
        ON m.id = t.mau_the_id
      WHERE t.thanh_vien_id = $1
      ORDER BY t.ngay_tao DESC
    `,
    [memberId],
  );
}
