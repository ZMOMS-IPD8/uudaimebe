import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { getAdminSystemLogs } from "@/server/quan-tri";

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

    const search = searchParams.get("search") ?? "";
    const hanhDong = searchParams.get("hanhDong") ?? "";
    const loaiDoiTuong = searchParams.get("loaiDoiTuong") ?? "";
    const nguoiThucHienId = searchParams.get("nguoiThucHienId") ?? "";
    const tuNgay = searchParams.get("tuNgay") ?? "";
    const denNgay = searchParams.get("denNgay") ?? "";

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

    if (tuNgay && !isValidDate(tuNgay)) {
      return NextResponse.json(
        {
          success: false,
          message: "Ngày bắt đầu không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (denNgay && !isValidDate(denNgay)) {
      return NextResponse.json(
        {
          success: false,
          message: "Ngày kết thúc không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (tuNgay && denNgay && tuNgay > denNgay) {
      return NextResponse.json(
        {
          success: false,
          message: "Ngày bắt đầu không được lớn hơn ngày kết thúc.",
        },
        { status: 400 },
      );
    }

    const data = await getAdminSystemLogs({
      search,
      hanhDong,
      loaiDoiTuong,
      nguoiThucHienId,
      tuNgay,
      denNgay,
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
    console.error("[ADMIN API - SYSTEM LOGS]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải nhật ký hệ thống.",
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
