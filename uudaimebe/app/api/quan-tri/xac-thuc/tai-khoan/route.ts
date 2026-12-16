import { NextRequest, NextResponse } from "next/server";

import { getAccountFromToken, SESSION_COOKIE_NAME } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  try {
    const account = await getAccountFromToken(token);

    if (!account || account.vai_tro !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Chưa đăng nhập hoặc không có quyền Admin",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
          },
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        account: {
          id: account.id,
          hoTen: account.ho_ten,
          email: account.email,
          vaiTro: account.vai_tro,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN ME]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể kiểm tra phiên đăng nhập",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
