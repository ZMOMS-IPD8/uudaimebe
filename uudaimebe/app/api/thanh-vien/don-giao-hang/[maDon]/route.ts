import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";

import {
  getMemberDeliveryOrderDetail,
  MemberDeliveryOrderError,
} from "@/server/thanh-vien/don-giao-hang";

type RouteContext = {
  params: Promise<{
    maDon: string;
  }>;
};

function jsonResponse(
  success: boolean,
  code: string,
  message: string,
  data: unknown,
  status = 200,
) {
  return NextResponse.json(
    {
      success,
      code,
      message,
      data,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    },
  );
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  await connection();

  try {
    const { maDon } = await params;

    const order = await getMemberDeliveryOrderDetail(maDon);

    return jsonResponse(
      true,
      "ORDER_DETAIL_FETCHED",
      "Lấy chi tiết đơn giao hàng thành công.",
      order,
    );
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof MemberDeliveryOrderError) {
      return jsonResponse(false, error.code, error.message, null, error.status);
    }

    console.error("GET_MEMBER_DELIVERY_ORDER_DETAIL_ERROR:", error);

    return jsonResponse(
      false,
      "INTERNAL_SERVER_ERROR",
      "Không thể lấy chi tiết đơn giao hàng. Vui lòng thử lại.",
      null,
      500,
    );
  }
}
