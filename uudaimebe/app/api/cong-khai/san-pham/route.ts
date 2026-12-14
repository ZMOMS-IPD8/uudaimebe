import { NextResponse } from "next/server";

import { layDanhSachSanPham } from "@/server/cong-khai/san-pham";

export const dynamic = "force-dynamic";

/**
 * GET: Lấy danh sách sản phẩm
 */
export async function GET() {
  try {
    const data = await layDanhSachSanPham();

    return NextResponse.json(
      {
        success: true,
        message: "Lấy danh sách sản phẩm thành công.",
        data,
        total: data.length,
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
        total: 0,
      },
      { status: 500 },
    );
  }
}
