import { db } from "@/lib/db";

import type {
  AdminCardBenefit,
  AdminCardBenefitListData,
  AdminCardBenefitListParams,
} from "./types";

type BenefitRow = {
  id: string;
  the_thanh_vien_id: string;
  san_pham_id: string | null;
  ten_san_pham_luu: string | null;
  ma_san_pham_luu: string | null;
  anh_san_pham_luu: string | null;
  so_luong: number | string | null;
  so_luong_da_dat: number | string | null;
  so_luong_da_giao: number | string | null;
  trang_thai: boolean;
  ngay_tao: string | Date | null;
};

const BENEFIT_SELECT = `
  id,
  the_thanh_vien_id,
  san_pham_id,
  ten_san_pham_luu,
  ma_san_pham_luu,
  anh_san_pham_luu,
  so_luong,
  so_luong_da_dat,
  so_luong_da_giao,
  trang_thai,
  ngay_tao
`;

function normalizePagination(page?: number, limit?: number) {
  const safePage =
    Number.isInteger(page) && Number(page) > 0 ? Number(page) : 1;

  const safeLimit =
    Number.isInteger(limit) && Number(limit) > 0
      ? Math.min(Number(limit), 100)
      : 20;

  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit,
  };
}

function mapBenefit(row: BenefitRow): AdminCardBenefit {
  return {
    id: String(row.id),
    the_thanh_vien_id: String(row.the_thanh_vien_id),
    san_pham_id: row.san_pham_id ? String(row.san_pham_id) : null,
    ten_san_pham_luu: String(row.ten_san_pham_luu ?? ""),
    ma_san_pham_luu: row.ma_san_pham_luu,
    anh_san_pham_luu: row.anh_san_pham_luu,
    so_luong: Number(row.so_luong ?? 0),
    so_luong_da_dat: Number(row.so_luong_da_dat ?? 0),
    so_luong_da_giao: Number(row.so_luong_da_giao ?? 0),
    trang_thai: Boolean(row.trang_thai),
    ngay_tao: row.ngay_tao ? new Date(row.ngay_tao).toISOString() : "",
  };
}

export async function getAdminCardBenefits(
  params: AdminCardBenefitListParams = {},
): Promise<AdminCardBenefitListData> {
  const { page, limit, offset } = normalizePagination(
    params.page,
    params.limit,
  );

  const conditions: string[] = [];
  const values: unknown[] = [];

  if (params.search?.trim()) {
    values.push(`%${params.search.trim()}%`);
    conditions.push(`ten_san_pham_luu ILIKE $${values.length}`);
  }

  if (typeof params.trangThai === "boolean") {
    values.push(params.trangThai);
    conditions.push(`trang_thai = $${values.length}`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countResult = await db.query<{ total: string }>(
    `
      SELECT COUNT(*)::text AS total
      FROM public.quyen_loi_the_thanh_vien
      ${whereClause}
    `,
    values,
  );

  const total = Number(countResult.rows[0]?.total ?? 0);

  const listValues = [...values, limit, offset];

  const listResult = await db.query<BenefitRow>(
    `
      SELECT ${BENEFIT_SELECT}
      FROM public.quyen_loi_the_thanh_vien
      ${whereClause}
      ORDER BY ngay_tao DESC NULLS LAST
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    listValues,
  );

  return {
    rows: listResult.rows.map(mapBenefit),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getAdminCardBenefitById(
  id: string,
): Promise<AdminCardBenefit | null> {
  const result = await db.query<BenefitRow>(
    `
      SELECT ${BENEFIT_SELECT}
      FROM public.quyen_loi_the_thanh_vien
      WHERE id = $1
      LIMIT 1
    `,
    [id],
  );

  const row = result.rows[0];

  return row ? mapBenefit(row) : null;
}
