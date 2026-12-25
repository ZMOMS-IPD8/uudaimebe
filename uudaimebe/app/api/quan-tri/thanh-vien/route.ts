import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { getAdminMembers } from "@/server/quan-tri";

export async function GET(request: Request) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") ?? "";
    const loaiThanhVien = searchParams.get("loaiThanhVien") ?? "";
    const trangThaiParam = searchParams.get("trangThai");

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

    if (loaiThanhVien && !["me_bau", "me_bim"].includes(loaiThanhVien)) {
      return NextResponse.json(
        {
          success: false,
          message: "Loại thành viên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (
      trangThaiParam !== null &&
      trangThaiParam !== "true" &&
      trangThaiParam !== "false"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Trạng thái thành viên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const trangThai =
      trangThaiParam === "true"
        ? true
        : trangThaiParam === "false"
          ? false
          : undefined;

    const data = await getAdminMembers({
      search,
      loaiThanhVien,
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
    console.error("[ADMIN API - MEMBERS]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách thành viên.",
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
