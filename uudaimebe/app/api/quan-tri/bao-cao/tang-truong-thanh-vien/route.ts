import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { getAdminMemberGrowth } from "@/server/quan-tri";

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export async function GET(request: Request) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const { searchParams } = new URL(request.url);

    const tuNgay = searchParams.get("tuNgay");
    const denNgay = searchParams.get("denNgay");

    if (!tuNgay || !denNgay) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng cung cấp ngày bắt đầu và ngày kết thúc.",
        },
        { status: 400 },
      );
    }

    if (!isValidDate(tuNgay) || !isValidDate(denNgay)) {
      return NextResponse.json(
        {
          success: false,
          message: "Khoảng thời gian không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (tuNgay > denNgay) {
      return NextResponse.json(
        {
          success: false,
          message: "Ngày bắt đầu không được lớn hơn ngày kết thúc.",
        },
        { status: 400 },
      );
    }

    const data = await getAdminMemberGrowth(tuNgay, denNgay);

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
    console.error("[ADMIN API - MEMBER GROWTH]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải báo cáo tăng trưởng thành viên.",
      },
      { status: 500 },
    );
  }
}
