import "server-only";

import { db } from "@/lib/db";

/* =====================================================
   TYPES
===================================================== */

export interface MembershipTemplate {
  id: string;
  ma_goi: string;
  ten_goi: string;
  slug: string;
  mo_ta: string | null;
  noi_dung_chi_tiet: string | null;
  anh_goi: string | null;
  anh_bia: string | null;
  thoi_han_ngay: number | null;
  gia_niem_yet: string;
  gia_ban: string;
  thu_tu_hien_thi: number | null;
}

export interface TemplateProduct {
  id: string;
  ma_san_pham: string;
  ten_san_pham: string;
  slug: string | null;
  mo_ta: string | null;
  anh_san_pham: string | null;
  anh_phu: string[] | null;
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  so_luong: number;
  thu_tu_hien_thi: number | null;
}

export interface MembershipTemplateDetail extends MembershipTemplate {
  san_pham: TemplateProduct[];
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

/* =====================================================
   CONSTANTS
===================================================== */

const PAGE_DEFAULT = 1;
const PAGE_SIZE_DEFAULT = 12;
const PAGE_SIZE_MAX = 100;

/* =====================================================
   HELPER
===================================================== */

function getPaginationValues(page?: number, pageSize?: number) {
  const currentPage =
    typeof page === "number" && Number.isSafeInteger(page) && page > 0
      ? page
      : PAGE_DEFAULT;

  const currentPageSize =
    typeof pageSize === "number" &&
    Number.isSafeInteger(pageSize) &&
    pageSize > 0
      ? Math.min(pageSize, PAGE_SIZE_MAX)
      : PAGE_SIZE_DEFAULT;

  return {
    page: currentPage,
    pageSize: currentPageSize,
    offset: (currentPage - 1) * currentPageSize,
  };
}

/* =====================================================
   SELECT FIELDS
===================================================== */

const MEMBERSHIP_TEMPLATE_FIELDS = `
  id,
  ma_the AS ma_goi,
  ten_the AS ten_goi,
  slug,
  mo_ta,
  noi_dung_chi_tiet,
  anh_the AS anh_goi,
  anh_bia,
  thoi_han_ngay,
  gia_niem_yet,
  gia_ban,
  thu_tu_hien_thi
`;

/* =====================================================
   DANH SÁCH MẪU THẺ THÀNH VIÊN
===================================================== */

export async function getMembershipTemplates(
  params: PaginationParams = {},
): Promise<PaginatedResult<MembershipTemplate>> {
  const { page, pageSize, offset } = getPaginationValues(
    params.page,
    params.pageSize,
  );

  // Đếm tổng số mẫu thẻ đang hoạt động.
  const countResult = await db.query<{ total: string }>(
    `
      SELECT COUNT(*) AS total
      FROM mau_the_thanh_vien
      WHERE trang_thai = TRUE
    `,
  );

  const totalItems = Number(countResult.rows[0]?.total ?? 0);
  const totalPages = Math.ceil(totalItems / pageSize);

  // Lấy danh sách mẫu thẻ theo trang.
  const result = await db.query<MembershipTemplate>(
    `
      SELECT
        ${MEMBERSHIP_TEMPLATE_FIELDS}
      FROM mau_the_thanh_vien
      WHERE trang_thai = TRUE
      ORDER BY
        thu_tu_hien_thi ASC NULLS LAST,
        ngay_tao DESC,
        id DESC
      LIMIT $1
      OFFSET $2
    `,
    [pageSize, offset],
  );

  return {
    data: result.rows,
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages,
      hasPreviousPage: page > 1,
      hasNextPage: page < totalPages,
    },
  };
}

/* =====================================================
   CHI TIẾT MẪU THẺ THÀNH VIÊN
===================================================== */

export async function getMembershipTemplateBySlug(
  slug: string,
): Promise<MembershipTemplateDetail | null> {
  const normalizedSlug = slug.trim();

  if (!normalizedSlug) {
    return null;
  }

  // Lấy thông tin mẫu thẻ.
  const templateResult = await db.query<MembershipTemplate>(
    `
      SELECT
        ${MEMBERSHIP_TEMPLATE_FIELDS}
      FROM mau_the_thanh_vien
      WHERE slug = $1
        AND trang_thai = TRUE
      LIMIT 1
    `,
    [normalizedSlug],
  );

  const template = templateResult.rows[0];

  if (!template) {
    return null;
  }

  // Lấy danh sách sản phẩm thuộc mẫu thẻ.
  const productResult = await db.query<TemplateProduct>(
    `
      SELECT
        sp.id,
        sp.ma_san_pham,
        sp.ten_san_pham,
        sp.slug,
        sp.mo_ta,
        sp.anh_san_pham,
        sp.anh_phu,
        sp.thuong_hieu,
        sp.don_vi_tinh,
        spt.so_luong,
        spt.thu_tu_hien_thi
      FROM san_pham_trong_mau_the spt
      INNER JOIN san_pham sp
        ON sp.id = spt.san_pham_id
      WHERE spt.mau_the_id = $1
        AND sp.trang_thai = TRUE
      ORDER BY
        spt.thu_tu_hien_thi ASC NULLS LAST,
        sp.ten_san_pham ASC
    `,
    [template.id],
  );

  return {
    ...template,
    san_pham: productResult.rows,
  };
}
