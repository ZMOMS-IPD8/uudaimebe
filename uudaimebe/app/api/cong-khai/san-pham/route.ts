import { NextRequest, NextResponse } from "next/server";

import { layDanhSachSanPham } from "@/server/cong-khai/san-pham";

/**
 * GET: Lấy danh sách sản phẩm có phân trang
 *
 * Query params:
 * - page: Trang hiện tại (mặc định 1)
 * - pageSize: Số sản phẩm mỗi trang (mặc định 12, tối đa 100)
 *
 * Ví dụ:
 * /api/cong-khai/san-pham?page=1&pageSize=12
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const page = Number(searchParams.get("page") ?? 1);
    const pageSize = Number(searchParams.get("pageSize") ?? 12);

    const result = await layDanhSachSanPham({
      page,
      pageSize,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Lấy danh sách sản phẩm thành công.",
        data: result.data,
        pagination: result.pagination,
        total: result.pagination.totalItems,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API PRODUCT LIST]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể lấy danh sách sản phẩm.",
        data: [],
        pagination: {
          page: 1,
          pageSize: 12,
          totalItems: 0,
          totalPages: 0,
          hasPreviousPage: false,
          hasNextPage: false,
        },
        total: 0,
      },
      { status: 500 },
    );
  }
}
