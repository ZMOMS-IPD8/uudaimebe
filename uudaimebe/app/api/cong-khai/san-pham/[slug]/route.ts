import { NextRequest, NextResponse } from "next/server";

import { layChiTietSanPham } from "@/server/cong-khai/san-pham";

interface RouteContext {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-dynamic";

/**
 * GET: Lấy chi tiết sản phẩm theo slug
 */
export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const { slug } = await params;
    const normalizedSlug = slug?.trim();

    if (!normalizedSlug) {
      return NextResponse.json(
        {
          success: false,
          message: "Slug sản phẩm không hợp lệ.",
          data: null,
        },
        { status: 400 },
      );
    }

    const data = await layChiTietSanPham(normalizedSlug);

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy sản phẩm.",
          data: null,
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Lấy chi tiết sản phẩm thành công.",
        data,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API PRODUCT DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể lấy chi tiết sản phẩm.",
        data: null,
      },
      { status: 500 },
    );
  }
}
