import { NextRequest, NextResponse } from "next/server";
import { loginMember, AuthServiceError } from "@/server/thanh-vien/auth";
import type { LoginInput } from "@/lib/auth/validation";

export async function POST(request: NextRequest) {
  try {
    let body: LoginInput;

    try {
      body = (await request.json()) as LoginInput;
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_REQUEST",
          message: "Dữ liệu gửi lên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const account = await loginMember(body);

    return NextResponse.json(
      {
        success: true,
        code: "LOGIN_SUCCESS",
        message: "Đăng nhập thành công.",
        data: {
          account: {
            id: account.id,
            ho_ten: account.ho_ten,
            email: account.email,
            so_dien_thoai: account.so_dien_thoai,
            vai_tro: account.vai_tro,
          },
        },
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    if (error instanceof AuthServiceError) {
      let status = 400;
      let message: string | Record<string, string> = error.message;

      switch (error.code) {
        case "INVALID_CREDENTIALS":
          status = 401;
          break;

        case "ACCOUNT_INACTIVE":
        case "FORBIDDEN":
          status = 403;
          break;

        case "VALIDATION_ERROR":
          status = 400;

          try {
            message = JSON.parse(error.message);
          } catch {
            message = error.message;
          }
          break;

        default:
          status = 400;
      }

      return NextResponse.json(
        {
          success: false,
          code: error.code,
          message:
            error.code === "VALIDATION_ERROR"
              ? "Vui lòng kiểm tra lại thông tin đăng nhập."
              : message,
          ...(error.code === "VALIDATION_ERROR" ? { errors: message } : {}),
        },
        { status },
      );
    }

    console.error("[API LOGIN MEMBER]", error);

    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.",
      },
      { status: 500 },
    );
  }
}
