import "server-only";

import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  destroySession,
  getCurrentAccount,
  type AuthAccount,
} from "@/lib/auth/session";

export class OrderManagerAuthError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = "OrderManagerAuthError";
    this.code = code;
  }
}

type LoginOrderManagerInput = {
  soDienThoai: string;
  matKhau: string;
};

type OrderManagerAccountRow = AuthAccount & {
  mat_khau_hash: string;
};

export async function loginOrderManager({
  soDienThoai,
  matKhau,
}: LoginOrderManagerInput): Promise<AuthAccount> {
  const phone = soDienThoai.trim();

  if (!/^0[35789]\d{8}$/.test(phone)) {
    throw new OrderManagerAuthError(
      "Số điện thoại không hợp lệ.",
      "INVALID_PHONE",
    );
  }

  if (!matKhau) {
    throw new OrderManagerAuthError(
      "Vui lòng nhập mật khẩu.",
      "INVALID_PASSWORD",
    );
  }

  const result = await db.query<OrderManagerAccountRow>(
    `
      SELECT
        id,
        ho_ten,
        email,
        so_dien_thoai,
        vai_tro,
        trang_thai,
        mat_khau_hash
      FROM public.tai_khoan
      WHERE so_dien_thoai = $1
        AND vai_tro = $2
      LIMIT 1
    `,
    [phone, "quan_ly_don_hang"],
  );

  const account = result.rows[0];

  if (!account) {
    throw new OrderManagerAuthError(
      "Thông tin đăng nhập không chính xác.",
      "INVALID_CREDENTIALS",
    );
  }

  if (!account.trang_thai) {
    throw new OrderManagerAuthError(
      "Tài khoản hiện đang bị khóa.",
      "ACCOUNT_DISABLED",
    );
  }

  if (!account.mat_khau_hash) {
    throw new OrderManagerAuthError(
      "Tài khoản chưa được thiết lập mật khẩu.",
      "PASSWORD_NOT_SET",
    );
  }

  const isValidPassword = await verifyPassword(account.mat_khau_hash, matKhau);

  if (!isValidPassword) {
    throw new OrderManagerAuthError(
      "Thông tin đăng nhập không chính xác.",
      "INVALID_CREDENTIALS",
    );
  }

  await createSession(account.id);

  return {
    id: account.id,
    ho_ten: account.ho_ten,
    email: account.email,
    so_dien_thoai: account.so_dien_thoai,
    vai_tro: account.vai_tro,
    trang_thai: account.trang_thai,
  };
}

export async function getCurrentOrderManager(): Promise<AuthAccount | null> {
  const account = await getCurrentAccount();

  if (!account || account.vai_tro !== "quan_ly_don_hang") {
    return null;
  }

  return account;
}

export async function requireOrderManager(): Promise<AuthAccount> {
  const account = await getCurrentOrderManager();

  if (!account) {
    throw new OrderManagerAuthError(
      "Bạn không có quyền truy cập chức năng này.",
      "UNAUTHORIZED",
    );
  }

  return account;
}

export async function logoutOrderManager(): Promise<void> {
  await destroySession();
}
