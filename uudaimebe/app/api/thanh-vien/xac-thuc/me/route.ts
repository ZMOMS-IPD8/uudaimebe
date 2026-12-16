import { connection } from "next/server";
import { NextResponse } from "next/server";

import { getCurrentMember } from "@/server/thanh-vien/auth";

export async function GET() {
  try {
    await connection();

    const member = await getCurrentMember();

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          code: "UNAUTHENTICATED",
          message: "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn.",
          data: null,
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
          },
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        code: "AUTHENTICATED",
        message: "Lấy thông tin tài khoản thành công.",
        data: {
          account: {
            id: member.id,
            ho_ten: member.ho_ten,
            email: member.email,
            so_dien_thoai: member.so_dien_thoai,
            vai_tro: member.vai_tro,
            trang_thai: member.trang_thai,
          },
          thanh_vien: member.thanh_vien
            ? {
                id: member.thanh_vien.id,
                tai_khoan_id: member.thanh_vien.tai_khoan_id,
                loai_thanh_vien: member.thanh_vien.loai_thanh_vien,
                ngay_du_sinh: member.thanh_vien.ngay_du_sinh,
                ngay_sinh_cua_be: member.thanh_vien.ngay_sinh_cua_be,
                tinh_thanh_dang_song: member.thanh_vien.tinh_thanh_dang_song,
                ghi_chu: member.thanh_vien.ghi_chu,
              }
            : null,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error: unknown) {
    console.error("[API GET CURRENT MEMBER]", error);

    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "Không thể lấy thông tin tài khoản. Vui lòng thử lại sau.",
        data: null,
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
