import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";

import {
  createMemberDeliveryOrder,
  getMemberDeliveryOrders,
  MemberDeliveryOrderError,
  type CreateMemberDeliveryOrderInput,
} from "@/server/thanh-vien/don-giao-hang";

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

export async function GET() {
  await connection();

  try {
    const orders = await getMemberDeliveryOrders();

    return jsonResponse(
      true,
      "ORDERS_FETCHED",
      "Lấy danh sách đơn giao hàng thành công.",
      {
        items: orders,
        total: orders.length,
      },
    );
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof MemberDeliveryOrderError) {
      return jsonResponse(false, error.code, error.message, null, error.status);
    }

    console.error("GET_MEMBER_DELIVERY_ORDERS_ERROR:", error);

    return jsonResponse(
      false,
      "INTERNAL_SERVER_ERROR",
      "Không thể lấy danh sách đơn giao hàng. Vui lòng thử lại.",
      null,
      500,
    );
  }
}

export async function POST(request: NextRequest) {
  await connection();

  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse(
        false,
        "INVALID_REQUEST_BODY",
        "Dữ liệu gửi lên không hợp lệ.",
        null,
        400,
      );
    }

    const input = body as Partial<CreateMemberDeliveryOrderInput>;

    if (
      typeof input.theThanhVienId !== "string" ||
      !input.theThanhVienId.trim() ||
      !Array.isArray(input.quyenLoiIds) ||
      input.quyenLoiIds.length === 0 ||
      !input.quyenLoiIds.every(
        (id) => typeof id === "string" && id.trim().length > 0,
      ) ||
      typeof input.diaChiCuThe !== "string" ||
      !input.diaChiCuThe.trim()
    ) {
      return jsonResponse(
        false,
        "INVALID_REQUEST_BODY",
        "Thiếu hoặc sai thông tin thẻ thành viên, quyền lợi hoặc địa chỉ nhận hàng.",
        null,
        400,
      );
    }

    const result = await createMemberDeliveryOrder(
      input as CreateMemberDeliveryOrderInput,
    );

    return jsonResponse(
      true,
      "ORDER_CREATED",
      "Tạo đơn giao hàng thành công.",
      result,
      201,
    );
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof MemberDeliveryOrderError) {
      return jsonResponse(false, error.code, error.message, null, error.status);
    }

    if (error instanceof SyntaxError) {
      return jsonResponse(
        false,
        "INVALID_JSON",
        "Dữ liệu JSON không hợp lệ.",
        null,
        400,
      );
    }

    console.error("CREATE_MEMBER_DELIVERY_ORDER_ERROR:", error);

    return jsonResponse(
      false,
      "INTERNAL_SERVER_ERROR",
      "Không thể tạo đơn giao hàng. Vui lòng thử lại.",
      null,
      500,
    );
  }
}
