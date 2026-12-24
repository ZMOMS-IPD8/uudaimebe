import { NextResponse, connection } from "next/server";
import { AdminAuthError, loginAdmin } from "@/server/quan-tri";

export async function POST(request: Request) {
  await connection();

  try {
    const body = await request.json();

    const account = await loginAdmin({
      soDienThoai: body?.soDienThoai,
      matKhau: body?.matKhau,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Đăng nhập thành công.",
        data: {
          id: account.id,
          ho_ten: account.ho_ten,
          email: account.email,
          so_dien_thoai: account.so_dien_thoai,
          vai_tro: account.vai_tro,
        },
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    if (error instanceof AdminAuthError) {
      const status =
        error.code === "INVALID_PHONE" || error.code === "INVALID_PASSWORD"
          ? 400
          : error.code === "ACCOUNT_INACTIVE"
            ? 403
            : 401;

      return NextResponse.json(
        {
          success: false,
          message: error.message,
          code: error.code,
        },
        {
          status,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu gửi lên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    console.error("[ADMIN LOGIN]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Đã xảy ra lỗi khi đăng nhập.",
      },
      { status: 500 },
    );
  }
}
