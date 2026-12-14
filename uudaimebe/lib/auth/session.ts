import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

// ============================================
// SESSION CONFIG
// ============================================

export const SESSION_COOKIE_NAME = "zmoms_session";

export const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;

// ============================================
// TYPES
// ============================================

export type AccountRole = "admin" | "nhan_vien" | "member";

export type AuthAccount = {
  id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  vai_tro: AccountRole;
  trang_thai: boolean;
};

// ============================================
// TOKEN UTILS
// ============================================

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// ============================================
// CREATE SESSION
// ============================================

export async function createSession(accountId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);

  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);

  // Kiểm tra tài khoản trước khi tạo phiên.
  const accountResult = await db.query(
    `SELECT id
     FROM public.tai_khoan
     WHERE id = $1
       AND trang_thai = TRUE
     LIMIT 1`,
    [accountId],
  );

  if (accountResult.rows.length === 0) {
    throw new Error("ACCOUNT_NOT_FOUND_OR_INACTIVE");
  }

  // Lưu hash token vào database.
  await db.query(
    `INSERT INTO public.phien_dang_nhap (
      tai_khoan_id,
      token_hash,
      het_han_luc
    )
    VALUES ($1, $2, $3)`,
    [accountId, tokenHash, expiresAt],
  );

  try {
    // Lưu token gốc vào HttpOnly Cookie.
    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION_SECONDS,
      expires: expiresAt,
    });
  } catch (error) {
    // Nếu không thể thiết lập cookie, thu hồi phiên vừa tạo.
    await db.query(
      `UPDATE public.phien_dang_nhap
       SET thu_hoi_luc = NOW()
       WHERE token_hash = $1
         AND thu_hoi_luc IS NULL`,
      [tokenHash],
    );

    throw error;
  }
}

// ============================================
// GET CURRENT ACCOUNT
// ============================================

export async function getCurrentAccount(): Promise<AuthAccount | null> {
  const cookieStore = await cookies();

  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const tokenHash = hashToken(token);

  const result = await db.query(
    `SELECT
      tk.id,
      tk.ho_ten,
      tk.email,
      tk.so_dien_thoai,
      tk.vai_tro,
      tk.trang_thai
    FROM public.phien_dang_nhap ps
    INNER JOIN public.tai_khoan tk
      ON tk.id = ps.tai_khoan_id
    WHERE ps.token_hash = $1
      AND ps.het_han_luc > NOW()
      AND ps.thu_hoi_luc IS NULL
      AND tk.trang_thai = TRUE
    LIMIT 1`,
    [tokenHash],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0] as AuthAccount;
}

// ============================================
// REQUIRE AUTHENTICATED ACCOUNT
// ============================================

export async function requireAccount(): Promise<AuthAccount> {
  const account = await getCurrentAccount();

  if (!account) {
    throw new Error("UNAUTHENTICATED");
  }

  return account;
}

// ============================================
// REQUIRE ROLE
// ============================================

export async function requireRole(
  allowedRoles: AccountRole[],
): Promise<AuthAccount> {
  const account = await requireAccount();

  if (!allowedRoles.includes(account.vai_tro)) {
    throw new Error("FORBIDDEN");
  }

  return account;
}

// ============================================
// DESTROY SESSION
// ============================================

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();

  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  try {
    if (token) {
      // Thu hồi phiên, không xóa lịch sử đăng nhập.
      await db.query(
        `UPDATE public.phien_dang_nhap
         SET thu_hoi_luc = NOW()
         WHERE token_hash = $1
           AND thu_hoi_luc IS NULL`,
        [hashToken(token)],
      );
    }
  } finally {
    // Luôn xóa cookie trên trình duyệt.
    cookieStore.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });
  }
}
