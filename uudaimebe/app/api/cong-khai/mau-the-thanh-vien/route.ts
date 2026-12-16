import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";

import { getMembershipTemplates } from "@/server/cong-khai/mau-the-thanh-vien";

const PAGE_DEFAULT = 1;
const PAGE_SIZE_DEFAULT = 12;
const PAGE_SIZE_MAX = 100;

interface ErrorResponse {
  success: false;
  message: string;
  data: [];
  pagination: null;
}

function isValidPositiveInteger(value: string | null): boolean {
  if (value === null) {
    return true;
  }

  if (!/^\d+$/.test(value)) {
    return false;
  }

  const numberValue = Number(value);

  return Number.isSafeInteger(numberValue) && numberValue >= 1;
}

function createErrorResponse(
  message: string,
  status: number,
): NextResponse<ErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      message,
      data: [],
      pagination: null,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const searchParams = new URL(request.url).searchParams;

    const pageParam = searchParams.get("page");
    const pageSizeParam = searchParams.get("pageSize");

    if (
      !isValidPositiveInteger(pageParam) ||
      !isValidPositiveInteger(pageSizeParam)
    ) {
      return createErrorResponse("Tham số phân trang không hợp lệ.", 400);
    }

    const page = pageParam === null ? PAGE_DEFAULT : Number(pageParam);

    const requestedPageSize =
      pageSizeParam === null ? PAGE_SIZE_DEFAULT : Number(pageSizeParam);

    const pageSize = Math.min(requestedPageSize, PAGE_SIZE_MAX);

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
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[API MEMBERSHIP TEMPLATE LIST]", error);

    return createErrorResponse(
      "Hệ thống chưa thể lấy danh sách mẫu thẻ thành viên. Vui lòng thử lại sau.",
      500,
    );
  }
}
