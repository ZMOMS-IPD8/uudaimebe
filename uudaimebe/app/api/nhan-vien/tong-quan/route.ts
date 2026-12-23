import { NextResponse } from "next/server";
import { connection } from "next/server";

import { getStaffOverview } from "@/server/nhan-vien";

function jsonResponse(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}

export async function GET() {
  await connection();

  try {
    const overview = await getStaffOverview();

    return jsonResponse({
      success: true,
      data: overview,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Không tìm thấy thông tin nhân viên."
    ) {
      return jsonResponse(
        {
          success: false,
          message: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.",
        },
        401,
      );
    }

    console.error("[STAFF_OVERVIEW_API_ERROR]", error);

    return jsonResponse(
      {
        success: false,
        message: "Không thể tải dữ liệu tổng quan. Vui lòng thử lại.",
      },
      500,
    );
  }
}
