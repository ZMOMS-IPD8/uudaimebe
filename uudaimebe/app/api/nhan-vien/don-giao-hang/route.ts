import { NextRequest, NextResponse } from "next/server";

import { getCurrentStaff, searchDeliveryOrders } from "@/server/nhan-vien";

import type { DeliveryOrderSearchInput } from "@/server/nhan-vien";

function parsePositiveInteger(
  value: string | null,
  fallback: number,
  max?: number,
) {
  if (!value) return fallback;

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return fallback;
  }

  return max ? Math.min(parsed, max) : parsed;
}

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}

export async function GET(request: NextRequest) {
  try {
    const staff = await getCurrentStaff();

    if (!staff) {
      return jsonResponse(
        {
          success: false,
          message: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.",
        },
        401,
      );
    }

    const searchParams = request.nextUrl.searchParams;

    const input: DeliveryOrderSearchInput = {
      tuKhoa: searchParams.get("tuKhoa")?.trim() || undefined,

      trangThai: searchParams.get("trangThai")?.trim() || undefined,

      tuNgay: searchParams.get("tuNgay")?.trim() || undefined,

      denNgay: searchParams.get("denNgay")?.trim() || undefined,

      sapXepTheo: searchParams.get("sapXepTheo")?.trim() || "ngay_tao",

      thuTuSapXep: searchParams.get("thuTuSapXep")?.trim() || "desc",

      trang: parsePositiveInteger(searchParams.get("trang"), 1),

      moiTrang: parsePositiveInteger(searchParams.get("moiTrang"), 20, 100),
    };

    const result = await searchDeliveryOrders(input);

    return jsonResponse(
      {
        success: true,
        data: result.duLieu,
        phanTrang: result.phanTrang,
      },
      200,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    const validationMessages = ["không hợp lệ", "không được lớn hơn"];

    const isValidationError = validationMessages.some((item) =>
      message.includes(item),
    );

    return jsonResponse(
      {
        success: false,
        message: isValidationError
          ? message
          : "Đã xảy ra lỗi khi tải danh sách đơn giao hàng.",
      },
      isValidationError ? 400 : 500,
    );
  }
}
