import "server-only";

import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  getCurrentAccount,
  destroySession,
  type AuthAccount,
} from "@/lib/auth/session";

export type StaffLoginInput = {
  soDienThoai: string;
  matKhau: string;
};

export type StaffAuthErrorCode =
  | "INVALID_PHONE"
  | "INVALID_PASSWORD"
  | "INVALID_CREDENTIALS"
  | "ACCOUNT_INACTIVE"
  | "FORBIDDEN";

export class StaffAuthError extends Error {
  constructor(
    public readonly code: StaffAuthErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "StaffAuthError";
  }
}

/**
 * Đăng nhập nhân viên bằng số điện thoại và mật khẩu.
 */
export async function loginStaff(input: StaffLoginInput): Promise<AuthAccount> {
  const soDienThoai = String(input?.soDienThoai ?? "").trim();
  const matKhau = input?.matKhau;

  if (!/^0[35789]\d{8}$/.test(soDienThoai)) {
    throw new StaffAuthError("INVALID_PHONE", "Số điện thoại không hợp lệ.");
  }

  if (typeof matKhau !== "string" || !matKhau) {
    throw new StaffAuthError("INVALID_PASSWORD", "Vui lòng nhập mật khẩu.");
  }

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
     WHERE so_dien_thoai = $1
     LIMIT 1`,
    [soDienThoai],
  );

  if (result.rows.length === 0) {
    throw new StaffAuthError(
      "INVALID_CREDENTIALS",
      "Số điện thoại hoặc mật khẩu không chính xác.",
    );
  }

  const account = result.rows[0] as {
    id: string;
    ho_ten: string;
    email: string | null;
    so_dien_thoai: string | null;
    mat_khau_hash: string;
    vai_tro: string;
    trang_thai: boolean;
  };

  if (account.vai_tro !== "nhan_vien") {
    throw new StaffAuthError(
      "FORBIDDEN",
      "Tài khoản không có quyền truy cập khu vực nhân viên.",
    );
  }

  if (!account.trang_thai) {
    throw new StaffAuthError(
      "ACCOUNT_INACTIVE",
      "Tài khoản nhân viên đã bị khóa.",
    );
  }

  const isPasswordValid = await verifyPassword(account.mat_khau_hash, matKhau);

  if (!isPasswordValid) {
    throw new StaffAuthError(
      "INVALID_CREDENTIALS",
      "Số điện thoại hoặc mật khẩu không chính xác.",
    );
  }

  await createSession(account.id);

  return {
    id: account.id,
    ho_ten: account.ho_ten,
    email: account.email,
    so_dien_thoai: account.so_dien_thoai,
    vai_tro: "nhan_vien",
    trang_thai: account.trang_thai,
  };
}

/**
 * Lấy thông tin nhân viên đang đăng nhập.
 */
export async function getCurrentStaff(): Promise<AuthAccount | null> {
  const account = await getCurrentAccount();

  if (!account || account.vai_tro !== "nhan_vien" || !account.trang_thai) {
    return null;
  }

  return account;
}

/**
 * Đăng xuất nhân viên và thu hồi session hiện tại.
 */
export async function logoutStaff(): Promise<void> {
  await destroySession();
}
