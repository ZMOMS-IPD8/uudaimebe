import "server-only";

import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  getCurrentAccount,
  destroySession,
  type AuthAccount,
} from "@/lib/auth/session";

export type AdminLoginInput = {
  soDienThoai: string;
  matKhau: string;
};

export type AdminAuthErrorCode =
  | "INVALID_PHONE"
  | "INVALID_PASSWORD"
  | "INVALID_CREDENTIALS"
  | "ACCOUNT_INACTIVE"
  | "PASSWORD_NOT_SET"
  | "FORBIDDEN"
  | "UNAUTHORIZED";

export class AdminAuthError extends Error {
  constructor(
    public readonly code: AdminAuthErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AdminAuthError";
  }
}

type AdminAccountRow = {
  id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  mat_khau_hash: string | null;
  vai_tro: string;
  trang_thai: boolean;
};

export async function loginAdmin(input: AdminLoginInput): Promise<AuthAccount> {
  const soDienThoai = String(input?.soDienThoai ?? "").trim();
  const matKhau = input?.matKhau;

  if (!/^0[35789]\d{8}$/.test(soDienThoai)) {
    throw new AdminAuthError("INVALID_PHONE", "Số điện thoại không hợp lệ.");
  }

  if (typeof matKhau !== "string" || !matKhau) {
    throw new AdminAuthError("INVALID_PASSWORD", "Vui lòng nhập mật khẩu.");
  }

  const result = await db.query<AdminAccountRow>(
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
       AND vai_tro = $2
     LIMIT 1`,
    [soDienThoai, "quan_tri"],
  );

  const account = result.rows[0];

  if (!account) {
    throw new AdminAuthError(
      "INVALID_CREDENTIALS",
      "Số điện thoại hoặc mật khẩu không chính xác.",
    );
  }

  if (!account.trang_thai) {
    throw new AdminAuthError(
      "ACCOUNT_INACTIVE",
      "Tài khoản quản trị hiện đang bị khóa.",
    );
  }

  if (!account.mat_khau_hash) {
    throw new AdminAuthError(
      "PASSWORD_NOT_SET",
      "Tài khoản chưa được thiết lập mật khẩu.",
    );
  }

  const isPasswordValid = await verifyPassword(account.mat_khau_hash, matKhau);

  if (!isPasswordValid) {
    throw new AdminAuthError(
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
    vai_tro: "quan_tri",
    trang_thai: account.trang_thai,
  };
}

export async function getCurrentAdmin(): Promise<AuthAccount | null> {
  const account = await getCurrentAccount();

  if (!account || account.vai_tro !== "quan_tri" || !account.trang_thai) {
    return null;
  }

  return account;
}

export async function requireAdmin(): Promise<AuthAccount> {
  const account = await getCurrentAdmin();

  if (!account) {
    throw new AdminAuthError(
      "UNAUTHORIZED",
      "Bạn không có quyền truy cập khu vực quản trị.",
    );
  }

  return account;
}

export async function logoutAdmin(): Promise<void> {
  await destroySession();
}
