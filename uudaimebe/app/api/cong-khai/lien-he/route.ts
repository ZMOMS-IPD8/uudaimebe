import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "API liên hệ đang hoạt động.",
    data: null,
  });
}
