import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { getAdminCardBenefits } from "@/server/quan-tri";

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

    const data = await getAdminCardBenefits({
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
    console.error("[ADMIN API - CARD BENEFITS]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách quyền lợi thẻ.",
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
