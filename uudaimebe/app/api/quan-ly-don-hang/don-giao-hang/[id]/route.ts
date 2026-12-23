import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import {
  getOrderManagerOrderDetail,
  updateOrderManagerOrder,
  OrderManagerAuthError,
  OrderManagerOrderError,
} from "@/server/quan-ly-don-hang";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function getErrorStatus(error: unknown) {
  if (
    error instanceof OrderManagerAuthError ||
    error instanceof OrderManagerOrderError
  ) {
    if (error.code === "ORDER_NOT_FOUND") return 404;
    if (error.code === "UNAUTHORIZED") return 401;
    return 400;
  }

  return 500;
}

function getErrorMessage(error: unknown, fallback: string) {
  if (
    error instanceof OrderManagerAuthError ||
    error instanceof OrderManagerOrderError
  ) {
    return error.message;
  }

  return fallback;
}

function isValidUpdateBody(body: unknown): body is Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return false;
  }

  const data = body as Record<string, unknown>;

  const actions = [
    "approve",
    "reject",
    "ship",
    "edit_shipping",
    "deliver",
    "delivery_failed",
  ];

  if (typeof data.action !== "string" || !actions.includes(data.action)) {
    return false;
  }

  if (data.action === "reject" || data.action === "delivery_failed") {
    return typeof data.reason === "string";
  }

  if (data.action === "ship" || data.action === "edit_shipping") {
    return (
      typeof data.carrier === "string" && typeof data.trackingCode === "string"
    );
  }

  return true;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Thiếu mã đơn hàng.",
        },
        { status: 400 },
      );
    }

    const data = await getOrderManagerOrderDetail(id);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    unstable_rethrow(error);

    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error, "Không thể tải chi tiết đơn hàng."),
      },
      { status: getErrorStatus(error) },
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Thiếu mã đơn hàng.",
        },
        { status: 400 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu gửi lên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (!isValidUpdateBody(body)) {
      return NextResponse.json(
        {
          success: false,
          message: "Thông tin cập nhật đơn hàng không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const data = await updateOrderManagerOrder(id, body as never);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    unstable_rethrow(error);

    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error, "Không thể cập nhật đơn hàng."),
      },
      { status: getErrorStatus(error) },
    );
  }
}
