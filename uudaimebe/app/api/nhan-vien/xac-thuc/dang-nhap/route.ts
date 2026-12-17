import { NextRequest, NextResponse } from "next/server";
import { loginStaff, StaffAuthError } from "@/server/nhan-vien";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const account = await loginStaff({
      soDienThoai: body.soDienThoai,
      matKhau: body.matKhau,
    });

    return NextResponse.json({
      success: true,
      message: "Đăng nhập thành công.",
      data: {
        id: account.id,
        hoTen: account.ho_ten,
        soDienThoai: account.so_dien_thoai,
        vaiTro: account.vai_tro,
      },
    });
  } catch (error) {
    if (error instanceof StaffAuthError) {
      const status =
        error.code === "FORBIDDEN"
          ? 403
          : error.code === "ACCOUNT_INACTIVE"
            ? 403
            : error.code === "INVALID_PHONE"
              ? 400
              : error.code === "INVALID_PASSWORD"
                ? 400
                : 401;

      return NextResponse.json(
        {
          success: false,
          message: error.message,
          code: error.code,
        },
        { status },
      );
    }

    console.error("[STAFF_LOGIN_ERROR]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Đã xảy ra lỗi hệ thống. Vui lòng thử lại.",
      },
      { status: 500 },
    );
  }
}
