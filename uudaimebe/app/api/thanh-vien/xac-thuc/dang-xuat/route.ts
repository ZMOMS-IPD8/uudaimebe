import { NextResponse } from "next/server";
import { logoutMember } from "@/server/thanh-vien/auth";

export async function POST(request: Request) {
  try {
    await logoutMember();

    return NextResponse.redirect(
      new URL("/thanh-vien/dang-nhap?loggedOut=1", request.url),
      303,
    );
  } catch (error: unknown) {
    console.error("[API LOGOUT MEMBER]", error);

    return NextResponse.redirect(
      new URL("/thanh-vien?logoutError=1", request.url),
      303,
    );
  }
}
