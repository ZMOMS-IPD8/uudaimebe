import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const identifier =
      typeof body.identifier === "string" ? body.identifier.trim() : "";

    const password = typeof body.password === "string" ? body.password : "";

    if (!identifier || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng nhập email/số điện thoại và mật khẩu",
        },
        { status: 400 },
      );
    }

    // Phân biệt Email và số điện thoại
    const isEmail = identifier.includes("@");

    const result = await db.query(
      `SELECT
          id,
          ho_ten,
          email,
          so_dien_thoai,
          mat_khau_hash,
          vai_tro,
          trang_thai
       FROM public.tai_khoan
       WHERE ${
         isEmail ? "LOWER(TRIM(email)) = LOWER($1)" : "so_dien_thoai = $1"
       }
       LIMIT 1`,
      [identifier],
    );

    const account = result.rows[0];

    // Chỉ cho phép Admin đăng nhập
    if (!account || account.vai_tro !== "admin" || !account.trang_thai) {
      return NextResponse.json(
        {
          success: false,
          message: "Thông tin đăng nhập không chính xác",
        },
        { status: 401 },
      );
    }

    // Kiểm tra mật khẩu
    const isValid = await verifyPassword(account.mat_khau_hash, password);

    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Thông tin đăng nhập không chính xác",
        },
        { status: 401 },
      );
    }

    // Cập nhật lần đăng nhập cuối
    await db.query(
      `UPDATE public.tai_khoan
       SET lan_dang_nhap_cuoi = NOW()
       WHERE id = $1`,
      [account.id],
    );

    // Tạo session
    await createSession(account.id);

    return NextResponse.json(
      {
        success: true,
        message: "Đăng nhập thành công",
        account: {
          id: account.id,
          hoTen: account.ho_ten,
          email: account.email,
          soDienThoai: account.so_dien_thoai,
          vaiTro: account.vai_tro,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN LOGIN]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Đã xảy ra lỗi khi đăng nhập",
      },
      { status: 500 },
    );
  }
}
