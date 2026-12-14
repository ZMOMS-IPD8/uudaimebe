import { NextRequest, NextResponse } from "next/server";

import { getMembershipTemplateBySlug } from "@/server/cong-khai/mau-the-thanh-vien";

interface RouteContext {
  params: Promise<{
    slug: string;
  }>;
}

/**
 * GET: Lấy chi tiết mẫu thẻ thành viên theo slug.
 *
 * Response:
 * - Thông tin mẫu thẻ.
 * - Giá niêm yết.
 * - Giá bán.
 * - Mô tả và nội dung chi tiết.
 * - Danh sách sản phẩm thuộc mẫu thẻ.
 */
export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const { slug } = await params;
    const normalizedSlug = slug?.trim();

    if (!normalizedSlug) {
      return NextResponse.json(
        {
          success: false,
          message: "Slug mẫu thẻ thành viên không hợp lệ.",
          data: null,
        },
        { status: 400 },
      );
    }

    const data = await getMembershipTemplateBySlug(normalizedSlug);

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy mẫu thẻ thành viên.",
          data: null,
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Lấy chi tiết mẫu thẻ thành viên thành công.",
        data,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API MEMBERSHIP TEMPLATE DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể lấy chi tiết mẫu thẻ thành viên.",
        data: null,
      },
      { status: 500 },
    );
  }
}
