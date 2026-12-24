import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminDeliveryOrderById,
  updateAdminOrderShipping,
} from "@/server/quan-tri";

import type { AdminShippingInput } from "@/server/quan-tri/don-giao-hang/types";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validateShippingInput(input: Record<string, unknown>): string | null {
  if (
    typeof input.don_vi_van_chuyen !== "string" ||
    !input.don_vi_van_chuyen.trim()
  ) {
    return "Vui lòng nhập đơn vị vận chuyển.";
  }

  if (typeof input.ma_van_don !== "string" || !input.ma_van_don.trim()) {
    return "Vui lòng nhập mã vận đơn.";
  }

  for (const field of ["ghi_chu_giao_hang", "ghi_chu_noi_bo"]) {
    if (
      input[field] !== undefined &&
      input[field] !== null &&
      typeof input[field] !== "string"
    ) {
      return `Dữ liệu trường ${field} không hợp lệ.`;
    }
  }

  return null;
}

export async function GET(_request: Request, { params }: RouteContext) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const { id } = await params;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Mã đơn giao hàng không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const order = await getAdminDeliveryOrderById(id);

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy đơn giao hàng.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: order,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN API - DELIVERY ORDER DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải chi tiết đơn giao hàng.",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const { id } = await params;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Mã đơn giao hàng không hợp lệ.",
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
          message: "Dữ liệu JSON không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu vận chuyển không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;

    const allowedFields = [
      "don_vi_van_chuyen",
      "ma_van_don",
      "ghi_chu_giao_hang",
      "ghi_chu_noi_bo",
    ];

    const invalidField = Object.keys(input).find(
      (key) => !allowedFields.includes(key),
    );

    if (invalidField) {
      return NextResponse.json(
        {
          success: false,
          message: `Trường dữ liệu không được hỗ trợ: ${invalidField}.`,
        },
        { status: 400 },
      );
    }

    const validation = validateShippingInput(input);

    if (validation) {
      return NextResponse.json(
        {
          success: false,
          message: validation,
        },
        { status: 400 },
      );
    }

    await updateAdminOrderShipping(id, input as AdminShippingInput);

    return NextResponse.json(
      {
        success: true,
        message: "Cập nhật thông tin vận chuyển thành công.",
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "Không tìm thấy đơn giao hàng.") {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 404 },
      );
    }

    if (
      message === "Vui lòng nhập đơn vị vận chuyển." ||
      message === "Vui lòng nhập mã vận đơn." ||
      message === "Đơn hàng chưa ở trạng thái được cập nhật vận chuyển."
    ) {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 400 },
      );
    }

    console.error("[ADMIN API - UPDATE SHIPPING]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể cập nhật thông tin vận chuyển.",
      },
      { status: 500 },
    );
  }
}
