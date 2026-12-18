import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";

import { getAccountFromToken, SESSION_COOKIE_NAME } from "@/lib/auth/session";

import { getMemberFromAccount } from "@/server/thanh-vien/auth";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function GET(request: NextRequest) {
  try {
    await connection();

    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const account = await getAccountFromToken(token);

    if (!account || account.vai_tro !== "member") {
      return NextResponse.json(
        {
          success: false,
          code: "UNAUTHENTICATED",
          message: "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn.",
          data: null,
        },
        {
          status: 401,
          headers: NO_STORE_HEADERS,
        },
      );
    }

    const member = await getMemberFromAccount(account);

    if (!member?.thanh_vien) {
      return NextResponse.json(
        {
          success: false,
          code: "MEMBER_NOT_FOUND",
          message:
            "Không tìm thấy hồ sơ thành viên hoặc hồ sơ đã ngừng hoạt động.",
          data: null,
        },
        {
          status: 404,
          headers: NO_STORE_HEADERS,
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        code: "MEMBER_PROFILE_SUCCESS",
        message: "Lấy thông tin thành viên thành công.",
        data: {
          tai_khoan: {
            id: member.id,
            ho_ten: member.ho_ten,
            email: member.email,
            so_dien_thoai: member.so_dien_thoai,
            ngay_tao: null,
          },
          thanh_vien: {
            id: member.thanh_vien.id,
            loai_thanh_vien: member.thanh_vien.loai_thanh_vien,
            ngay_du_sinh: member.thanh_vien.ngay_du_sinh,
            ngay_sinh_cua_be: member.thanh_vien.ngay_sinh_cua_be,
            tinh_thanh_dang_song: member.thanh_vien.tinh_thanh_dang_song,
          },
        },
      },
      {
        status: 200,
        headers: NO_STORE_HEADERS,
      },
    );
  } catch (error) {
    unstable_rethrow(error);

    console.error("[API GET MEMBER PROFILE]", error);

    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "Không thể lấy thông tin thành viên. Vui lòng thử lại sau.",
        data: null,
      },
      {
        status: 500,
        headers: NO_STORE_HEADERS,
      },
    );
  }
}
