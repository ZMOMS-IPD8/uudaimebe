import { NextResponse, connection } from "next/server";
import { logoutAdmin } from "@/server/quan-tri";

export async function POST() {
  await connection();

  try {
    await logoutAdmin();

    return NextResponse.json(
      {
        success: true,
        message: "Đăng xuất thành công.",
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error("[ADMIN LOGOUT]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể đăng xuất.",
      },
      { status: 500 },
    );
  }
}
