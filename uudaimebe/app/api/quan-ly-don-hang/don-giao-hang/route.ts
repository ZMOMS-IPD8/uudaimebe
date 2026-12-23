import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import {
  getOrderManagerOrders,
  OrderManagerAuthError,
} from "@/server/quan-ly-don-hang";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const data = await getOrderManagerOrders({
      search: searchParams.get("search") ?? "",
      status: searchParams.get("status") ?? "",
    });

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof OrderManagerAuthError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        {
          status: error.code === "UNAUTHORIZED" ? 401 : 400,
        },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách đơn hàng.",
      },
      { status: 500 },
    );
  }
}
