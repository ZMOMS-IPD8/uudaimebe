import "server-only";

import { db } from "@/lib/db";
import {
  normalizeEmail,
  normalizePhone,
  normalizeFullName,
  normalizeLoginIdentifier,
  getLoginIdentifierType,
  validateRegister,
  validateLogin,
  type RegisterInput,
  type LoginInput,
} from "@/lib/auth/validation";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  getCurrentAccount,
  destroySession,
  type AuthAccount,
} from "@/lib/auth/session";

export type MemberProfile = {
  id: string;
  tai_khoan_id: string;
  loai_thanh_vien: "me_bau" | "me_bim" | null;
  ngay_du_sinh: string | null;
  ngay_sinh_cua_be: string | null;
  tinh_thanh_dang_song: string | null;
  ghi_chu: string | null;
};

export type MemberAccount = AuthAccount & {
  thanh_vien: MemberProfile | null;
};

export type RegisterResult = {
  account: AuthAccount;
  thanhVienId: string;
};

export class AuthServiceError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "AuthServiceError";
    this.code = code;
  }
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

function getConstraintName(error: unknown): string | null {
  if (typeof error === "object" && error !== null && "constraint" in error) {
    return (error as { constraint?: string }).constraint ?? null;
  }

  return null;
}

function mapUniqueViolation(error: unknown): AuthServiceError | null {
  if (!isUniqueViolation(error)) {
    return null;
  }

  const constraint = getConstraintName(error) ?? "";

  if (constraint.includes("email")) {
    return new AuthServiceError(
      "EMAIL_ALREADY_EXISTS",
      "Email đã được sử dụng",
    );
  }

  if (constraint.includes("so_dien_thoai")) {
    return new AuthServiceError(
      "PHONE_ALREADY_EXISTS",
      "Số điện thoại đã được sử dụng",
    );
  }

  return null;
}

export async function registerMember(
  input: RegisterInput,
): Promise<RegisterResult> {
  const validation = validateRegister(input);

  if (!validation.success || !validation.data) {
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      JSON.stringify(validation.errors),
    );
  }

  const data = validation.data;
  const hoTen = normalizeFullName(data.hoTen);
  const email = normalizeEmail(data.email);
  const soDienThoai = normalizePhone(data.soDienThoai);
  const matKhauHash = await hashPassword(data.matKhau);

  const client = await db.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const duplicateResult = await client.query(
      `SELECT email, so_dien_thoai
       FROM public.tai_khoan
       WHERE LOWER(email) = $1
          OR so_dien_thoai = $2
       LIMIT 1`,
      [email, soDienThoai],
    );

    if (duplicateResult.rows.length > 0) {
      const existing = duplicateResult.rows[0];

      if (existing.email && normalizeEmail(existing.email) === email) {
        throw new AuthServiceError(
          "EMAIL_ALREADY_EXISTS",
          "Email đã được sử dụng",
        );
      }

      if (existing.so_dien_thoai === soDienThoai) {
        throw new AuthServiceError(
          "PHONE_ALREADY_EXISTS",
          "Số điện thoại đã được sử dụng",
        );
      }
    }

    const accountResult = await client.query(
      `INSERT INTO public.tai_khoan (
        ho_ten,
        email,
        so_dien_thoai,
        mat_khau_hash,
        vai_tro,
        trang_thai
      )
      VALUES ($1, $2, $3, $4, $5, TRUE)
      RETURNING
        id,
        ho_ten,
        email,
        so_dien_thoai,
        vai_tro,
        trang_thai`,
      [hoTen, email, soDienThoai, matKhauHash, "member"],
    );

    const account = accountResult.rows[0] as AuthAccount;

    const memberResult = await client.query(
      `INSERT INTO public.thanh_vien (
        tai_khoan_id,
        loai_thanh_vien,
        ngay_du_sinh,
        ngay_sinh_cua_be,
        tinh_thanh_dang_song
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        account.id,
        data.loaiThanhVien,
        data.loaiThanhVien === "me_bau" ? data.ngayDuSinh : null,
        data.loaiThanhVien === "me_bim" ? data.ngaySinhCuaBe : null,
        data.tinhThanhDangSong,
      ],
    );

    const thanhVienId = memberResult.rows[0].id as string;

    await client.query("COMMIT");
    transactionStarted = false;

    return {
      account,
      thanhVienId,
    };
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    if (error instanceof AuthServiceError) {
      throw error;
    }

    const mappedError = mapUniqueViolation(error);

    if (mappedError) {
      throw mappedError;
    }

    throw error;
  } finally {
    client.release();
  }
}

export async function loginMember(input: LoginInput): Promise<AuthAccount> {
  const validation = validateLogin(input);

  if (!validation.success || !validation.data) {
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      JSON.stringify(validation.errors),
    );
  }

  const identifier = normalizeLoginIdentifier(validation.data.identifier);
  const identifierType = getLoginIdentifierType(identifier);
  const matKhau = validation.data.matKhau;

  const query =
    identifierType === "email"
      ? `SELECT
          id,
          ho_ten,
          email,
          so_dien_thoai,
          mat_khau_hash,
          vai_tro,
          trang_thai
        FROM public.tai_khoan
        WHERE LOWER(email) = $1
        LIMIT 1`
      : `SELECT
          id,
          ho_ten,
          email,
          so_dien_thoai,
          mat_khau_hash,
          vai_tro,
          trang_thai
        FROM public.tai_khoan
        WHERE so_dien_thoai = $1
        LIMIT 1`;

  const result = await db.query(query, [identifier]);

  if (result.rows.length === 0) {
    throw new AuthServiceError(
      "INVALID_CREDENTIALS",
      "Thông tin đăng nhập hoặc mật khẩu không chính xác",
    );
  }

  const account = result.rows[0];

  if (!account.trang_thai) {
    throw new AuthServiceError(
      "ACCOUNT_INACTIVE",
      "Tài khoản hiện không hoạt động",
    );
  }

  if (account.vai_tro !== "member") {
    throw new AuthServiceError(
      "FORBIDDEN",
      "Tài khoản không thuộc nhóm Thành viên",
    );
  }

  const isPasswordValid = await verifyPassword(account.mat_khau_hash, matKhau);

  if (!isPasswordValid) {
    throw new AuthServiceError(
      "INVALID_CREDENTIALS",
      "Thông tin đăng nhập hoặc mật khẩu không chính xác",
    );
  }

  const safeAccount: AuthAccount = {
    id: account.id,
    ho_ten: account.ho_ten,
    email: account.email,
    so_dien_thoai: account.so_dien_thoai,
    vai_tro: account.vai_tro,
    trang_thai: account.trang_thai,
  };

  await createSession(account.id);

  return safeAccount;
}

export async function getMemberFromAccount(
  account: AuthAccount | null,
): Promise<MemberAccount | null> {
  if (!account || account.vai_tro !== "member" || !account.trang_thai) {
    return null;
  }

  const result = await db.query(
    `SELECT
      tv.id,
      tv.tai_khoan_id,
      tv.loai_thanh_vien,
      tv.ngay_du_sinh,
      tv.ngay_sinh_cua_be,
      tv.tinh_thanh_dang_song,
      tv.ghi_chu
    FROM public.thanh_vien tv
    WHERE tv.tai_khoan_id = $1
      AND tv.trang_thai = TRUE
    LIMIT 1`,
    [account.id],
  );

  const member = result.rows[0] as MemberProfile | undefined;

  if (!member) {
    return null;
  }

  return {
    ...account,
    thanh_vien: member,
  };
}

export async function getCurrentMember(): Promise<MemberAccount | null> {
  const account = await getCurrentAccount();

  return getMemberFromAccount(account);
}

export async function getMemberByAccountId(
  accountId: string,
): Promise<MemberAccount | null> {
  const result = await db.query(
    `SELECT
      tk.id,
      tk.ho_ten,
      tk.email,
      tk.so_dien_thoai,
      tk.vai_tro,
      tk.trang_thai,
      tv.id AS thanh_vien_id,
      tv.tai_khoan_id,
      tv.loai_thanh_vien,
      tv.ngay_du_sinh,
      tv.ngay_sinh_cua_be,
      tv.tinh_thanh_dang_song,
      tv.ghi_chu
    FROM public.tai_khoan tk
    INNER JOIN public.thanh_vien tv
      ON tv.tai_khoan_id = tk.id
    WHERE tk.id = $1
      AND tk.vai_tro = 'member'
      AND tk.trang_thai = TRUE
      AND tv.trang_thai = TRUE
    LIMIT 1`,
    [accountId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];

  const member: MemberProfile = {
    id: row.thanh_vien_id,
    tai_khoan_id: row.tai_khoan_id,
    loai_thanh_vien: row.loai_thanh_vien,
    ngay_du_sinh: row.ngay_du_sinh,
    ngay_sinh_cua_be: row.ngay_sinh_cua_be,
    tinh_thanh_dang_song: row.tinh_thanh_dang_song,
    ghi_chu: row.ghi_chu,
  };

  return {
    id: row.id,
    ho_ten: row.ho_ten,
    email: row.email,
    so_dien_thoai: row.so_dien_thoai,
    vai_tro: row.vai_tro,
    trang_thai: row.trang_thai,
    thanh_vien: member,
  };
}

export async function logoutMember(): Promise<void> {
  await destroySession();
}
