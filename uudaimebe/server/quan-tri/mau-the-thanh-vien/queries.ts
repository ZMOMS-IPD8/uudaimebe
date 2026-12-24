import "server-only";

import {
  ensureAdmin,
  getPagination,
  getSearchValue,
  queryRows,
  queryOne,
} from "../shared";

import type { AdminCardTemplate } from "./types";

export async function getAdminCardTemplates(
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
      `(ten_the ILIKE $${values.length} OR ma_the ILIKE $${values.length} OR slug ILIKE $${values.length})`,
    );
  }

  if (typeof options.trangThai === "boolean") {
    values.push(options.trangThai);
    conditions.push(`trang_thai = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const count = await queryOne<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM mau_the_thanh_vien ${where}`,
    values,
  );

  const rows = await queryRows<AdminCardTemplate>(
    `
      SELECT *
      FROM mau_the_thanh_vien
      ${where}
      ORDER BY thu_tu_hien_thi ASC NULLS LAST, ngay_tao DESC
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

export async function getAdminCardTemplateById(id: string) {
  await ensureAdmin();

  return queryOne<AdminCardTemplate>(
    `SELECT * FROM mau_the_thanh_vien WHERE id = $1 LIMIT 1`,
    [id],
  );
}

export async function getAdminTemplateProducts(templateId: string) {
  await ensureAdmin();

  return queryRows(
    `
      SELECT
        spm.id,
        spm.mau_the_id,
        spm.san_pham_id,
        spm.so_luong,
        spm.thu_tu_hien_thi,
        spm.trang_thai,
        sp.ten_san_pham,
        sp.slug,
        sp.anh_san_pham,
        sp.don_vi_tinh,
        sp.thuong_hieu,
        sp.gia_niem_yet
      FROM san_pham_trong_mau_the spm
      INNER JOIN san_pham sp ON sp.id = spm.san_pham_id
      WHERE spm.mau_the_id = $1
      ORDER BY spm.thu_tu_hien_thi ASC NULLS LAST
    `,
    [templateId],
  );
}
