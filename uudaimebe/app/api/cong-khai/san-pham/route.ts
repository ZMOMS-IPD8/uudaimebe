import { NextRequest, NextResponse } from "next/server";

import { layDanhSachSanPham } from "@/server/cong-khai/san-pham";

function layThamSoSoNguyen(value: string | null, defaultValue: number): number {
  if (!value || !/^\d+$/.test(value.trim())) {
    return defaultValue;
  }

  const parsedValue = Number(value);

  if (!Number.isSafeInteger(parsedValue) || parsedValue < 1) {
    return defaultValue;
  }

  return parsedValue;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const page = layThamSoSoNguyen(searchParams.get("page"), 1);

    const pageSize = Math.min(
      layThamSoSoNguyen(searchParams.get("pageSize"), 12),
      100,
    );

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
