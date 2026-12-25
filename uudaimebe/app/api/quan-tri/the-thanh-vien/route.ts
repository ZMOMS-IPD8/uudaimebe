import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { getAdminMemberCards } from "@/server/quan-tri";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const VALID_STATUSES = ["chua_kich_hoat", "da_kich_hoat", "da_huy"];

const MAX_SEARCH_LENGTH = 150;
const MAX_PHONE_LENGTH = 30;
const MAX_LIMIT = 100;

function isValidDate(value: string): boolean {
  if (!DATE_REGEX.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export async function GET(request: Request) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);

    const search = (searchParams.get("search") ?? "").trim();

    const soDienThoai = (searchParams.get("soDienThoai") ?? "").trim();

    const trangThai = searchParams.get("trangThai") ?? "";

    const mauTheId = searchParams.get("mauTheId") ?? "";

    const tuNgayKichHoat = searchParams.get("tuNgayKichHoat") ?? "";

    const denNgayKichHoat = searchParams.get("denNgayKichHoat") ?? "";

    const pageValue = searchParams.get("page");
    const limitValue = searchParams.get("limit");

    const page = pageValue === null ? 1 : Number(pageValue);
    const limit = limitValue === null ? 20 : Number(limitValue);

    // Validate tìm kiếm
    if (search.length > MAX_SEARCH_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          message: "Từ khóa tìm kiếm quá dài.",
        },
        { status: 400 },
      );
    }

    if (soDienThoai.length > MAX_PHONE_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          message: "Số điện thoại không hợp lệ.",
        },
        { status: 400 },
      );
    }

    // Validate trạng thái thẻ
    if (trangThai && !VALID_STATUSES.includes(trangThai)) {
      return NextResponse.json(
        {
          success: false,
          message: "Trạng thái thẻ không hợp lệ.",
        },
        { status: 400 },
      );
    }

    // Validate ID mẫu thẻ
    if (mauTheId && !UUID_REGEX.test(mauTheId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Mã mẫu thẻ không hợp lệ.",
        },
        { status: 400 },
      );
    }

    // Validate ngày kích hoạt
    if (tuNgayKichHoat && !isValidDate(tuNgayKichHoat)) {
      return NextResponse.json(
        {
          success: false,
          message: "Ngày bắt đầu kích hoạt không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (denNgayKichHoat && !isValidDate(denNgayKichHoat)) {
      return NextResponse.json(
        {
          success: false,
          message: "Ngày kết thúc kích hoạt không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (tuNgayKichHoat && denNgayKichHoat && tuNgayKichHoat > denNgayKichHoat) {
      return NextResponse.json(
        {
          success: false,
          message: "Ngày bắt đầu không được lớn hơn ngày kết thúc.",
        },
        { status: 400 },
      );
    }

    // Validate phân trang
    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > MAX_LIMIT
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Tham số phân trang không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const data = await getAdminMemberCards({
      search,
      soDienThoai,
      trangThai,
      mauTheId,
      tuNgayKichHoat,
      denNgayKichHoat,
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
    console.error("[ADMIN API - MEMBER CARDS]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách thẻ thành viên.",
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
