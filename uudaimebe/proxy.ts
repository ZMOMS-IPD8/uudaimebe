import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminLogin = pathname === "/quan-tri/dang-nhap";
  const isAdminArea = pathname.startsWith("/quan-tri");

  if (!isAdminArea || isAdminLogin) {
    return NextResponse.next();
  }

  const session = request.cookies.get("zmoms_session")?.value;

  if (!session) {
    return NextResponse.redirect(new URL("/quan-tri/dang-nhap", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/quan-tri/:path*"],
};
