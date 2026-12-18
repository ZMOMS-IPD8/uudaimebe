import { NextRequest, NextResponse } from "next/server";

import {
  checkMemberPhone,
  ActivateMemberCardError,
} from "@/server/nhan-vien/kich-hoat-the";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

function jsonError(message: string, status: number, code?: string) {
  return NextResponse.json(
    {
      success: false,
      ...(code ? { code } : {}),
      message,
    },
    {
      status,
      headers: NO_STORE_HEADERS,
    },
  );
}

export async function POST(request: NextRequest) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonError("Dữ liệu gửi lên không hợp lệ.", 400, "INVALID_JSON");
    }

    if (
      !body ||
      typeof body !== "object" ||
      !("soDienThoai" in body) ||
      typeof body.soDienThoai !== "string"
    ) {
      return jsonError(
        "Vui lòng nhập số điện thoại khách hàng.",
        400,
        "INVALID_PHONE",
      );
    }

    const soDienThoai = body.soDienThoai.trim();

    const result = await checkMemberPhone(soDienThoai);

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      {
        status: 200,
        headers: NO_STORE_HEADERS,
      },
    );
  } catch (error) {
    if (error instanceof ActivateMemberCardError) {
      return jsonError(error.message, error.status, error.code);
    }

    console.error("[STAFF_MEMBER_PHONE_CHECK_ERROR]", error);

    return jsonError(
      "Không thể kiểm tra số điện thoại. Vui lòng thử lại.",
      500,
      "INTERNAL_SERVER_ERROR",
    );
  }
}
