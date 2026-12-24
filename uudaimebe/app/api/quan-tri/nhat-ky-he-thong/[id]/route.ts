import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { getAdminSystemLogById } from "@/server/quan-tri";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const { id } = await params;

    if (!/^[1-9]\d*$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Mã nhật ký không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const logId = Number(id);

    if (!Number.isSafeInteger(logId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Mã nhật ký không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const log = await getAdminSystemLogById(logId);

    if (!log) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy nhật ký hệ thống.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: log,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN API - SYSTEM LOG DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải chi tiết nhật ký hệ thống.",
      },
      { status: 500 },
    );
  }
}
