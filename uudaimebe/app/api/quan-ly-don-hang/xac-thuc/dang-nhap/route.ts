import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";

import {
  loginOrderManager,
  OrderManagerAuthError,
} from "@/server/quan-ly-don-hang/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const account = await loginOrderManager({
      soDienThoai: String(body.soDienThoai ?? ""),
      matKhau: String(body.matKhau ?? ""),
    });

    return NextResponse.json({
      success: true,
      data: {
        id: account.id,
        ho_ten: account.ho_ten,
        so_dien_thoai: account.so_dien_thoai,
        vai_tro: account.vai_tro,
      },
    });
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof OrderManagerAuthError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
          code: error.code,
        },
        {
          status: error.code === "UNAUTHORIZED" ? 401 : 400,
        },
      );
    }

    console.error("[ORDER_MANAGER_LOGIN_ERROR]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể đăng nhập. Vui lòng thử lại.",
      },
      { status: 500 },
    );
  }
}
