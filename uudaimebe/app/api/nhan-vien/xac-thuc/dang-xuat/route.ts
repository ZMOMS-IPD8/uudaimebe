import { NextResponse } from "next/server";
import { logoutStaff } from "@/server/nhan-vien";

export async function POST() {
  try {
    await logoutStaff();

    return NextResponse.json({
      success: true,
      message: "Đã đăng xuất.",
    });
  } catch (error) {
    console.error("[STAFF_LOGOUT_ERROR]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể đăng xuất. Vui lòng thử lại.",
      },
      { status: 500 },
    );
  }
}
