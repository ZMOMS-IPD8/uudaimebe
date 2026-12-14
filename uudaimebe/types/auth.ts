import "server-only";

import { db } from "@/lib/db";

/* =====================================================
   TYPES
===================================================== */

export interface SanPhamCongKhai {
  id: string;
  ma_san_pham: string;
  ten_san_pham: string;
  slug: string;
  mo_ta: string | null;
  anh_san_pham: string | null;
  anh_phu: string[] | null;
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
}

export interface ThamSoPhanTrang {
  page?: number;
  pageSize?: number;
}

export interface KetQuaPhanTrang<T> {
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

function layGiaTriPhanTrang(page?: number, pageSize?: number) {
  const currentPage =
    typeof page === "number" && Number.isFinite(page) && page > 0
      ? Math.floor(page)
      : PAGE_DEFAULT;

  const currentPageSize =
    typeof pageSize === "number" && Number.isFinite(pageSize) && pageSize > 0
      ? Math.min(Math.floor(pageSize), PAGE_SIZE_MAX)
      : PAGE_SIZE_DEFAULT;

  return {
    page: currentPage,
    pageSize: currentPageSize,
    offset: (currentPage - 1) * currentPageSize,
  };
}

/* =====================================================
   DANH SÁCH SẢN PHẨM
===================================================== */

export async function layDanhSachSanPham(
  params: ThamSoPhanTrang = {},
): Promise<KetQuaPhanTrang<SanPhamCongKhai>> {
  const { page, pageSize, offset } = layGiaTriPhanTrang(
    params.page,
    params.pageSize,
  );

  // Đếm tổng số sản phẩm đang hoạt động
  const countResult = await db.query<{ total: string }>(
    `
      SELECT COUNT(*) AS total
      FROM san_pham
      WHERE trang_thai = TRUE
    `,
  );

  const totalItems = Number(countResult.rows[0]?.total ?? 0);
  const totalPages = Math.ceil(totalItems / pageSize);

  // Lấy danh sách sản phẩm theo trang
  const result = await db.query<SanPhamCongKhai>(
    `
      SELECT
        id,
        ma_san_pham,
        ten_san_pham,
        slug,
        mo_ta,
        anh_san_pham,
        anh_phu,
        thuong_hieu,
        don_vi_tinh
      FROM san_pham
      WHERE trang_thai = TRUE
      ORDER BY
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
   CHI TIẾT SẢN PHẨM
===================================================== */

export async function layChiTietSanPham(
  slug: string,
): Promise<SanPhamCongKhai | null> {
  const normalizedSlug = slug.trim();

  if (!normalizedSlug) {
    return null;
  }

  const result = await db.query<SanPhamCongKhai>(
    `
      SELECT
        id,
        ma_san_pham,
        ten_san_pham,
        slug,
        mo_ta,
        anh_san_pham,
        anh_phu,
        thuong_hieu,
        don_vi_tinh
      FROM san_pham
      WHERE slug = $1
        AND trang_thai = TRUE
      LIMIT 1
    `,
    [normalizedSlug],
  );

  return result.rows[0] ?? null;
}
