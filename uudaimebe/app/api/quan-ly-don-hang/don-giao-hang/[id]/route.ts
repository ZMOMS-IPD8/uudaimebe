import { NextRequest, NextResponse, connection } from "next/server";
import { unstable_rethrow } from "next/navigation";

import {
  getOrderManagerOrderDetail,
  updateOrderManagerOrder,
  OrderManagerAuthError,
  OrderManagerOrderQueryError,
  OrderManagerOrderMutationError,
} from "@/server/quan-ly-don-hang";

import type { OrderManagerOrderAction } from "@/server/quan-ly-don-hang";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type UpdateBody = {
  action:
    | "approve"
    | "reject"
    | "ship"
    | "edit_shipping"
    | "deliver"
    | "delivery_failed";
  reason?: string;
  carrier?: string;
  trackingCode?: string;
  shippingNote?: string;
};

function getErrorCode(error: unknown): string | undefined {
  if (
    error instanceof OrderManagerAuthError ||
    error instanceof OrderManagerOrderQueryError ||
    error instanceof OrderManagerOrderMutationError
  ) {
    return error.code;
  }

  return undefined;
}

function getErrorStatus(error: unknown): number {
  const code = getErrorCode(error);

  if (code === "ORDER_NOT_FOUND") return 404;
  if (code === "UNAUTHORIZED") return 401;
  if (code === "INVALID_STATUS") return 409;

  if (
    error instanceof OrderManagerAuthError ||
    error instanceof OrderManagerOrderQueryError ||
    error instanceof OrderManagerOrderMutationError
  ) {
    return 400;
  }

  return 500;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function isValidUpdateBody(body: unknown): body is UpdateBody {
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

  if (
    data.shippingNote !== undefined &&
    typeof data.shippingNote !== "string"
  ) {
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

function toOrderAction(body: UpdateBody): OrderManagerOrderAction {
  switch (body.action) {
    case "approve":
      return { type: "approve" };

    case "reject":
      return {
        type: "reject",
        reason: body.reason!,
      };

    case "ship":
      return {
        type: "ship",
        carrier: body.carrier!,
        trackingCode: body.trackingCode!,
        shippingNote: body.shippingNote,
      };

    case "edit_shipping":
      return {
        type: "edit_shipping",
        carrier: body.carrier!,
        trackingCode: body.trackingCode!,
        shippingNote: body.shippingNote,
      };

    case "deliver":
      return { type: "deliver" };

    case "delivery_failed":
      return {
        type: "delivery_failed",
        reason: body.reason!,
      };
  }
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    await connection();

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

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy đơn hàng.",
        },
        { status: 404 },
      );
    }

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
    await connection();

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

    const result = await updateOrderManagerOrder(id, toOrderAction(body));

    return NextResponse.json({
      success: true,
      data: result.order,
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
