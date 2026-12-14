import { NextRequest, NextResponse } from "next/server";
import { loginMember, AuthServiceError } from "@/server/thanh-vien/auth";

import type { LoginInput } from "@/lib/auth/validation";

export async function POST(request: NextRequest) {
  try {
    // 1. Nhận dữ liệu đăng nhập
    const body = (await request.json()) as LoginInput;

    // 2. Gọi service đăng nhập
    // loginMember tự validate, kiểm tra tài khoản,
    // mật khẩu, trạng thái, vai trò và tạo session.
    const account = await loginMember(body);

    // 3. Trả kết quả thành công
    return NextResponse.json(
      {
        success: true,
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
    console.error("[API LOGIN MEMBER]", error);

    // 4. Xử lý lỗi nghiệp vụ
    if (error instanceof AuthServiceError) {
      let status = 400;

      switch (error.code) {
        case "INVALID_CREDENTIALS":
          status = 401;
          break;

        case "ACCOUNT_INACTIVE":
          status = 403;
          break;

        case "FORBIDDEN":
          status = 403;
          break;

        case "VALIDATION_ERROR":
          status = 400;
          break;

        default:
          status = 400;
      }

      let message: string | object = error.message;

      if (error.code === "VALIDATION_ERROR") {
        try {
          message = JSON.parse(error.message);
        } catch {
          message = error.message;
        }
      }

      return NextResponse.json(
        {
          success: false,
          code: error.code,
          message,
        },
        { status },
      );
    }

    // 5. Lỗi hệ thống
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
