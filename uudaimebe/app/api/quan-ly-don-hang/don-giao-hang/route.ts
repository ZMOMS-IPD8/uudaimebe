import { NextRequest, NextResponse, connection } from "next/server";
import { unstable_rethrow } from "next/navigation";

import {
  getOrderManagerOrders,
  OrderManagerAuthError,
  OrderManagerOrderQueryError,
  ORDER_MANAGER_ORDER_STATUSES,
} from "@/server/quan-ly-don-hang";

const validStatuses: readonly string[] = ORDER_MANAGER_ORDER_STATUSES;

function getErrorResponse(error: unknown) {
  if (error instanceof OrderManagerAuthError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        code: error.code,
      },
      { status: 401 },
    );
  }

  if (error instanceof OrderManagerOrderQueryError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        code: error.code,
      },
      { status: 400 },
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: "Đã xảy ra lỗi khi tải danh sách đơn hàng.",
    },
    { status: 500 },
  );
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const searchParams = request.nextUrl.searchParams;

    const search = searchParams.get("search")?.trim() ?? "";
    const status = searchParams.get("status") ?? "";
    const carrier = searchParams.get("carrier")?.trim() ?? "";
    const fromDate = searchParams.get("fromDate") ?? "";
    const toDate = searchParams.get("toDate") ?? "";

    const pageValue = searchParams.get("page");
    const limitValue = searchParams.get("limit");

    const sortBy = searchParams.get("sortBy") ?? "ngay_tao";
    const sortOrderValue = searchParams.get("sortOrder") ?? "desc";

    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        {
          success: false,
          message: "Trạng thái đơn hàng không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (
      pageValue !== null &&
      (!/^\d+$/.test(pageValue) || Number(pageValue) < 1)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Số trang không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (
      limitValue !== null &&
      (!/^\d+$/.test(limitValue) ||
        Number(limitValue) < 1 ||
        Number(limitValue) > 100)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Số lượng đơn hàng mỗi trang không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (!["asc", "desc"].includes(sortOrderValue)) {
      return NextResponse.json(
        {
          success: false,
          message: "Thứ tự sắp xếp không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const result = await getOrderManagerOrders({
      search,
      status: status as (typeof ORDER_MANAGER_ORDER_STATUSES)[number] | "",
      carrier,
      fromDate,
      toDate,
      page: pageValue ? Number(pageValue) : 1,
      limit: limitValue ? Number(limitValue) : 10,
      sortBy,
      sortOrder: sortOrderValue as "asc" | "desc",
    });

    return NextResponse.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    unstable_rethrow(error);
    return getErrorResponse(error);
  }
}
