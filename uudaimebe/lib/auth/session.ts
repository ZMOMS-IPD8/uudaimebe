import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

export const SESSION_COOKIE_NAME = "zmoms_session";
export const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;

export type AccountRole =
  | "quan_tri"
  | "nhan_vien"
  | "member"
  | "quan_ly_don_hang";

export type AuthAccount = {
  id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  vai_tro: AccountRole;
  trang_thai: boolean;
};

type AccountRow = {
  id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  vai_tro: string;
  trang_thai: boolean;
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function isValidToken(token: string | undefined): token is string {
  return Boolean(token && /^[a-f0-9]{64}$/i.test(token));
}

function isAccountRole(role: string): role is AccountRole {
  return (
    role === "quan_tri" ||
    role === "nhan_vien" ||
    role === "member" ||
    role === "quan_ly_don_hang"
  );
}

function getCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires: expiresAt,
  };
}

export async function createSession(accountId: string): Promise<void> {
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

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);

  await db.query(
    `UPDATE public.phien_dang_nhap
     SET thu_hoi_luc = NOW()
     WHERE tai_khoan_id = $1
       AND thu_hoi_luc IS NULL`,
    [accountId],
  );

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
    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE_NAME, token, {
      ...getCookieOptions(expiresAt),
      maxAge: SESSION_DURATION_SECONDS,
    });
  } catch (error) {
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

export async function getAccountFromToken(
  token: string | undefined,
): Promise<AuthAccount | null> {
  if (!isValidToken(token)) {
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

  const account = result.rows[0] as AccountRow;

  if (!isAccountRole(account.vai_tro)) {
    return null;
  }

  return {
    id: account.id,
    ho_ten: account.ho_ten,
    email: account.email,
    so_dien_thoai: account.so_dien_thoai,
    vai_tro: account.vai_tro,
    trang_thai: account.trang_thai,
  };
}

export async function getCurrentAccount(): Promise<AuthAccount | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  return getAccountFromToken(token);
}

export async function requireAccount(): Promise<AuthAccount> {
  const account = await getCurrentAccount();

  if (!account) {
    throw new Error("UNAUTHENTICATED");
  }

  return account;
}

export async function requireRole(
  allowedRoles: AccountRole[],
): Promise<AuthAccount> {
  const account = await requireAccount();

  if (!allowedRoles.includes(account.vai_tro)) {
    throw new Error("FORBIDDEN");
  }

  return account;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  try {
    if (isValidToken(token)) {
      await db.query(
        `UPDATE public.phien_dang_nhap
         SET thu_hoi_luc = NOW()
         WHERE token_hash = $1
           AND thu_hoi_luc IS NULL`,
        [hashToken(token)],
      );
    }
  } finally {
    cookieStore.set(SESSION_COOKIE_NAME, "", {
      ...getCookieOptions(new Date(0)),
      maxAge: 0,
    });
  }
}

export async function revokeAllSessions(accountId: string): Promise<void> {
  await db.query(
    `UPDATE public.phien_dang_nhap
     SET thu_hoi_luc = NOW()
     WHERE tai_khoan_id = $1
       AND thu_hoi_luc IS NULL`,
    [accountId],
  );
}
