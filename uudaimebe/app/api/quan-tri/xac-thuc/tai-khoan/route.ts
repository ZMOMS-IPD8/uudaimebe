import { NextResponse, connection } from "next/server";
import { getCurrentAdmin } from "@/server/quan-tri";

export async function GET() {
  await connection();

  try {
    const account = await getCurrentAdmin();

    if (!account) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng đăng nhập bằng tài khoản quản trị.",
        },
        {
          status: 401,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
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
    console.error("[ADMIN ACCOUNT]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể xác thực tài khoản.",
      },
      { status: 500 },
    );
  }
}
