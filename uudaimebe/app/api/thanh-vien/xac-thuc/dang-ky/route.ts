import { NextRequest, NextResponse } from "next/server";
import { registerMember, AuthServiceError } from "@/server/thanh-vien/auth";

import type { RegisterInput } from "@/lib/auth/validation";

export async function POST(request: NextRequest) {
  try {
    // 1. Đọc dữ liệu gửi lên
    let body: RegisterInput;

    try {
      body = (await request.json()) as RegisterInput;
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

    // 2. Xử lý đăng ký
    const result = await registerMember(body);

    // 3. Trả kết quả thành công
    return NextResponse.json(
      {
        success: true,
        code: "REGISTER_SUCCESS",
        message: "Đăng ký tài khoản thành công.",
        data: {
          thanhVienId: result.thanhVienId,
          account: {
            id: result.account.id,
            ho_ten: result.account.ho_ten,
            email: result.account.email,
            so_dien_thoai: result.account.so_dien_thoai,
          },
        },
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error("[API REGISTER MEMBER]", error);

    // 4. Lỗi nghiệp vụ
    if (error instanceof AuthServiceError) {
      if (error.code === "VALIDATION_ERROR") {
        let fieldErrors: unknown = {};

        try {
          fieldErrors = JSON.parse(error.message);
        } catch {
          fieldErrors = {};
        }

        return NextResponse.json(
          {
            success: false,
            code: "VALIDATION_ERROR",
            message: "Vui lòng kiểm tra lại thông tin đăng ký.",
            errors: fieldErrors,
          },
          { status: 400 },
        );
      }

      if (error.code === "EMAIL_ALREADY_EXISTS") {
        return NextResponse.json(
          {
            success: false,
            code: error.code,
            message: "Email này đã được đăng ký. Vui lòng sử dụng email khác.",
          },
          { status: 409 },
        );
      }

      if (error.code === "PHONE_ALREADY_EXISTS") {
        return NextResponse.json(
          {
            success: false,
            code: error.code,
            message:
              "Số điện thoại này đã được đăng ký. Vui lòng kiểm tra lại.",
          },
          { status: 409 },
        );
      }

      return NextResponse.json(
        {
          success: false,
          code: error.code,
          message: error.message,
        },
        { status: 400 },
      );
    }

    // 5. Lỗi hệ thống
    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "Hệ thống đang gặp sự cố. Vui lòng thử lại sau.",
      },
      { status: 500 },
    );
  }
}
