import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/session";

export async function requireAdminApi() {
  try {
    const account = await requireRole(["quan_tri"]);

    return {
      account,
      error: null,
    };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return {
        account: null,
        error: NextResponse.json(
          {
            success: false,
            message: "Vui lòng đăng nhập",
          },
          {
            status: 401,
            headers: { "Cache-Control": "no-store" },
          },
        ),
      };
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return {
        account: null,
        error: NextResponse.json(
          {
            success: false,
            message: "Bạn không có quyền thực hiện thao tác này",
          },
          {
            status: 403,
            headers: { "Cache-Control": "no-store" },
          },
        ),
      };
    }

    console.error("[ADMIN API AUTH]", error);

    return {
      account: null,
      error: NextResponse.json(
        {
          success: false,
          message: "Không thể xác thực tài khoản",
        },
        { status: 500 },
      ),
    };
  }
}
