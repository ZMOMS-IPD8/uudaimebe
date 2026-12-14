import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth/session";

export async function POST() {
  try {
    await destroySession();

    return NextResponse.json(
      {
        success: true,
        message: "Đăng xuất thành công",
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN LOGOUT]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể đăng xuất",
      },
      { status: 500 },
    );
  }
}
