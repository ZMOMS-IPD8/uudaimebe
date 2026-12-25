import { connection, NextResponse } from "next/server";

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
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ALLOWED_FIELDS = [
  "don_vi_van_chuyen",
  "ma_van_don",
  "ghi_chu_giao_hang",
  "ghi_chu_noi_bo",
] as const;

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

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
    const value = input[field];

    if (value !== undefined && value !== null && typeof value !== "string") {
      return `Dữ liệu trường ${field} không hợp lệ.`;
    }
  }

  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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
      return errorResponse("Mã đơn giao hàng không hợp lệ.", 400);
    }

    const order = await getAdminDeliveryOrderById(id);

    if (!order) {
      return errorResponse("Không tìm thấy đơn giao hàng.", 404);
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

    return errorResponse("Không thể tải chi tiết đơn giao hàng.", 500);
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
      return errorResponse("Mã đơn giao hàng không hợp lệ.", 400);
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse("Dữ liệu JSON không hợp lệ.", 400);
    }

    if (!isRecord(body)) {
      return errorResponse("Dữ liệu vận chuyển không hợp lệ.", 400);
    }

    const invalidField = Object.keys(body).find(
      (field) =>
        !ALLOWED_FIELDS.includes(field as (typeof ALLOWED_FIELDS)[number]),
    );

    if (invalidField) {
      return errorResponse(
        `Trường dữ liệu không được hỗ trợ: ${invalidField}.`,
        400,
      );
    }

    const validation = validateShippingInput(body);

    if (validation) {
      return errorResponse(validation, 400);
    }

    const input: AdminShippingInput = {
      don_vi_van_chuyen: (body.don_vi_van_chuyen as string).trim(),
      ma_van_don: (body.ma_van_don as string).trim(),
      ghi_chu_giao_hang:
        typeof body.ghi_chu_giao_hang === "string"
          ? body.ghi_chu_giao_hang.trim() || null
          : null,
      ghi_chu_noi_bo:
        typeof body.ghi_chu_noi_bo === "string"
          ? body.ghi_chu_noi_bo.trim() || null
          : null,
    };

    await updateAdminOrderShipping(id, input);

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
      return errorResponse(message, 404);
    }

    if (
      message === "Vui lòng nhập đơn vị vận chuyển." ||
      message === "Vui lòng nhập mã vận đơn."
    ) {
      return errorResponse(message, 400);
    }

    if (
      message ===
        "Chỉ được cập nhật thông tin vận chuyển khi đơn hàng đang giao." ||
      message === "Trạng thái đơn hàng đã thay đổi. Vui lòng tải lại dữ liệu."
    ) {
      return errorResponse(message, 409);
    }

    console.error("[ADMIN API - UPDATE SHIPPING]", error);

    return errorResponse("Không thể cập nhật thông tin vận chuyển.", 500);
  }
}
