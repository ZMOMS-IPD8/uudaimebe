import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { getAdminStaff } from "@/server/quan-tri";

export async function GET(request: Request) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") ?? "";
    const trangThaiParam = searchParams.get("trangThai");

    const trangThai =
      trangThaiParam === "true"
        ? true
        : trangThaiParam === "false"
          ? false
          : undefined;

    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 20);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Thông tin phân trang không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const data = await getAdminStaff({
      search,
      trangThai,
      page,
      limit,
    });

    return NextResponse.json(
      {
        success: true,
        data,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN API - STAFF LIST]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách nhân viên.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
