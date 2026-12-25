import "server-only";

import {
  ensureAdmin,
  getPagination,
  getSearchValue,
  queryRows,
  queryOne,
} from "../shared";

import type { AdminCardTemplate, AdminTemplateProduct } from "./types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const TEMPLATE_SELECT = `
  SELECT
    id,
    ten_the,
    slug,
    mo_ta,
    noi_dung_chi_tiet,
    anh_the,
    anh_bia,
    gia_niem_yet::text AS gia_niem_yet,
    gia_ban::text AS gia_ban,
    trang_thai,
    thu_tu_hien_thi,
    ngay_tao,
    ngay_cap_nhat
  FROM mau_the_thanh_vien
`;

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
    const parameter = `$${values.length}`;

    conditions.push(`(ten_the ILIKE ${parameter} OR slug ILIKE ${parameter})`);
  }

  if (typeof options.trangThai === "boolean") {
    values.push(options.trangThai);
    conditions.push(`trang_thai = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const count = await queryOne<{ total: number }>(
    `
      SELECT COUNT(*)::int AS total
      FROM mau_the_thanh_vien
      ${where}
    `,
    values,
  );

  const rows = await queryRows<AdminCardTemplate>(
    `
      ${TEMPLATE_SELECT}
      ${where}
      ORDER BY
        thu_tu_hien_thi ASC NULLS LAST,
        ngay_tao DESC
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

export async function getAdminCardTemplateById(id: string) {
  await ensureAdmin();

  if (typeof id !== "string" || !UUID_REGEX.test(id)) {
    throw new Error("ID mẫu thẻ không hợp lệ.");
  }

  return queryOne<AdminCardTemplate>(
    `
      ${TEMPLATE_SELECT}
      WHERE id = $1
      LIMIT 1
    `,
    [id],
  );
}

export async function getAdminTemplateProducts(templateId: string) {
  await ensureAdmin();

  if (typeof templateId !== "string" || !UUID_REGEX.test(templateId)) {
    throw new Error("ID mẫu thẻ không hợp lệ.");
  }

  return queryRows<AdminTemplateProduct>(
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
        sp.gia_niem_yet::text AS gia_niem_yet
      FROM san_pham_trong_mau_the spm
      INNER JOIN san_pham sp
        ON sp.id = spm.san_pham_id
      WHERE spm.mau_the_id = $1
      ORDER BY
        spm.thu_tu_hien_thi ASC NULLS LAST,
        spm.id ASC
    `,
    [templateId],
  );
}
