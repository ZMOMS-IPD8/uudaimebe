import { NextResponse } from "next/server";
import { logoutOrderManager } from "@/server/quan-ly-don-hang";

export async function POST() {
  await logoutOrderManager();

  return NextResponse.json({
    success: true,
    message: "Đăng xuất thành công.",
  });
}
