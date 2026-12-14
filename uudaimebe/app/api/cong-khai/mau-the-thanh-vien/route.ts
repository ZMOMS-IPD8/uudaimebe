import { NextRequest, NextResponse } from "next/server";

import { getMembershipTemplates } from "@/server/cong-khai/mau-the-thanh-vien";

/**
 * GET: Lấy danh sách mẫu thẻ thành viên.
 *
 * Query:
 * - page: Trang hiện tại (mặc định 1).
 * - pageSize: Số bản ghi mỗi trang (mặc định 12, tối đa 100).
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const pageParam = searchParams.get("page");
    const pageSizeParam = searchParams.get("pageSize");

    // Kiểm tra tham số phân trang.
    const isValidPage =
      pageParam === null ||
      (/^\d+$/.test(pageParam) &&
        Number.isSafeInteger(Number(pageParam)) &&
        Number(pageParam) >= 1);

    const isValidPageSize =
      pageSizeParam === null ||
      (/^\d+$/.test(pageSizeParam) &&
        Number.isSafeInteger(Number(pageSizeParam)) &&
        Number(pageSizeParam) >= 1 &&
        Number(pageSizeParam) <= 100);

    if (!isValidPage || !isValidPageSize) {
      return NextResponse.json(
        {
          success: false,
          message: "Tham số phân trang không hợp lệ.",
          data: [],
          pagination: null,
        },
        { status: 400 },
      );
    }

    const page = pageParam === null ? 1 : Number(pageParam);
    const pageSize = pageSizeParam === null ? 12 : Number(pageSizeParam);

    const result = await getMembershipTemplates({
      page,
      pageSize,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Lấy danh sách mẫu thẻ thành viên thành công.",
        data: result.data,
        pagination: result.pagination,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API MEMBERSHIP TEMPLATE LIST]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể lấy danh sách mẫu thẻ thành viên.",
        data: [],
        pagination: null,
      },
      { status: 500 },
    );
  }
}
