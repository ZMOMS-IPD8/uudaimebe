import { NextRequest, NextResponse, connection } from "next/server";

import { searchMembers } from "@/server/nhan-vien/thanh-vien";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

function jsonError(message: string, status: number, code?: string) {
  return NextResponse.json(
    {
      success: false,
      ...(code ? { code } : {}),
      message,
    },
    {
      status,
      headers: NO_STORE_HEADERS,
    },
  );
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const params = request.nextUrl.searchParams;

    const tuKhoa = (params.get("tuKhoa") ?? "").trim();
    const trangThaiParam = params.get("trangThai");
    const trangParam = params.get("trang");
    const moiTrangParam = params.get("moiTrang");

    const trang = trangParam === null ? 1 : Number(trangParam);
    const moiTrang = moiTrangParam === null ? 20 : Number(moiTrangParam);

    let trangThai: boolean | undefined;

    if (trangThaiParam === "true") {
      trangThai = true;
    } else if (trangThaiParam === "false") {
      trangThai = false;
    } else if (trangThaiParam !== null && trangThaiParam !== "") {
      return jsonError("Trạng thái lọc không hợp lệ.", 400, "INVALID_STATUS");
    }

    if (
      !Number.isSafeInteger(trang) ||
      trang < 1 ||
      !Number.isSafeInteger(moiTrang) ||
      moiTrang < 1 ||
      moiTrang > 100
    ) {
      return jsonError(
        "Thông tin phân trang không hợp lệ.",
        400,
        "INVALID_PAGINATION",
      );
    }

    const result = await searchMembers({
      tuKhoa,
      trangThai,
      trang,
      moiTrang,
    });

    return NextResponse.json(
      {
        success: true,
        data: result.duLieu,
        phanTrang: result.phanTrang,
      },
      {
        status: 200,
        headers: NO_STORE_HEADERS,
      },
    );
  } catch (error) {
    console.error("[STAFF_MEMBERS_GET_ERROR]", error);

    return jsonError(
      "Không thể tải danh sách khách hàng. Vui lòng thử lại.",
      500,
      "INTERNAL_SERVER_ERROR",
    );
  }
}
