import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";

import {
  createMemberDeliveryOrder,
  MemberDeliveryOrderError,
  type CreateMemberDeliveryOrderInput,
} from "@/server/thanh-vien/don-giao-hang";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function POST(request: NextRequest) {
  try {
    await connection();

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_REQUEST_BODY",
          message: "Dữ liệu gửi lên không hợp lệ.",
          data: null,
        },
        {
          status: 400,
          headers: NO_STORE_HEADERS,
        },
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_REQUEST_BODY",
          message: "Dữ liệu gửi lên không hợp lệ.",
          data: null,
        },
        {
          status: 400,
          headers: NO_STORE_HEADERS,
        },
      );
    }

    const input = body as CreateMemberDeliveryOrderInput;
    const result = await createMemberDeliveryOrder(input);

    return NextResponse.json(
      {
        success: true,
        code: "CREATE_DELIVERY_ORDER_SUCCESS",
        message: "Tạo đơn giao quà thành công.",
        data: result,
      },
      {
        status: 201,
        headers: NO_STORE_HEADERS,
      },
    );
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof MemberDeliveryOrderError) {
      return NextResponse.json(
        {
          success: false,
          code: error.code,
          message: error.message,
          data: null,
        },
        {
          status: error.status,
          headers: NO_STORE_HEADERS,
        },
      );
    }

    console.error("[CREATE_MEMBER_DELIVERY_ORDER_ERROR]", error);

    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "Không thể tạo đơn giao quà. Vui lòng thử lại.",
        data: null,
      },
      {
        status: 500,
        headers: NO_STORE_HEADERS,
      },
    );
  }
}
