import { NextRequest, NextResponse } from "next/server";

import { getMembershipTemplateBySlug } from "@/server/cong-khai/mau-the-thanh-vien";

interface RouteContext {
  params: Promise<{
    slug: string;
  }>;
}

interface ErrorResponse {
  success: false;
  message: string;
  data: null;
}

function createErrorResponse(
  message: string,
  status: number,
): NextResponse<ErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

function isValidSlug(slug: string): boolean {
  return (
    slug.length > 0 &&
    slug.length <= 220 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)
  );
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const { slug } = await params;

    const normalizedSlug = typeof slug === "string" ? slug.trim() : "";

    if (!isValidSlug(normalizedSlug)) {
      return createErrorResponse("Slug mẫu thẻ thành viên không hợp lệ.", 400);
    }

    const template = await getMembershipTemplateBySlug(normalizedSlug);

    if (!template) {
      return createErrorResponse(
        "Không tìm thấy mẫu thẻ thành viên hoặc mẫu thẻ đã ngừng hoạt động.",
        404,
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Lấy chi tiết mẫu thẻ thành viên thành công.",
        data: template,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[API MEMBERSHIP TEMPLATE DETAIL]", error);

    return createErrorResponse(
      "Hệ thống chưa thể lấy chi tiết mẫu thẻ thành viên. Vui lòng thử lại sau.",
      500,
    );
  }
}
