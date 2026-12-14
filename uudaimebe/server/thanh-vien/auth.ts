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

// ============================================
// TYPES
// ============================================

export type MemberProfile = {
  id: string;
  tai_khoan_id: string;
  ma_thanh_vien: string | null;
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

// ============================================
// DATABASE ERROR
// ============================================

function isUniqueViolation(error: unknown): boolean {
  if (typeof error === "object" && error !== null && "code" in error) {
    return (error as { code?: string }).code === "23505";
  }

  return false;
}

function getConstraintName(error: unknown): string | null {
  if (typeof error === "object" && error !== null && "constraint" in error) {
    return (error as { constraint?: string }).constraint ?? null;
  }

  return null;
}

// ============================================
// REGISTER MEMBER
// ============================================

/**
 * Đăng ký Thành viên.
 *
 * Tạo đồng thời:
 * 1. tai_khoan
 * 2. thanh_vien
 *
 * Hai thao tác nằm trong cùng một transaction.
 *
 * Không tự động tạo session.
 * Sau khi đăng ký thành công, người dùng có thể đăng nhập.
 */
export async function registerMember(
  input: RegisterInput,
): Promise<RegisterResult> {
  // ------------------------------------------
  // 1. VALIDATE
  // ------------------------------------------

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

  // ------------------------------------------
  // 2. HASH PASSWORD
  // ------------------------------------------

  const matKhauHash = await hashPassword(data.matKhau);

  // ------------------------------------------
  // 3. DATABASE TRANSACTION
  // ------------------------------------------

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    // Kiểm tra email hoặc số điện thoại đã tồn tại.
    const duplicateResult = await client.query(
      `SELECT
        email,
        so_dien_thoai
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

    // ----------------------------------------
    // 4. CREATE ACCOUNT
    // ----------------------------------------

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

    // ----------------------------------------
    // 5. CREATE MEMBER PROFILE
    // ----------------------------------------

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

    // ----------------------------------------
    // 6. COMMIT
    // ----------------------------------------

    await client.query("COMMIT");

    return {
      account,
      thanhVienId,
    };
  } catch (error) {
    await client.query("ROLLBACK");

    // Xử lý lỗi UNIQUE từ database.
    if (isUniqueViolation(error)) {
      const constraint = getConstraintName(error);

      if (constraint === "tai_khoan_email_key") {
        throw new AuthServiceError(
          "EMAIL_ALREADY_EXISTS",
          "Email đã được sử dụng",
        );
      }

      if (constraint === "tai_khoan_so_dien_thoai_key") {
        throw new AuthServiceError(
          "PHONE_ALREADY_EXISTS",
          "Số điện thoại đã được sử dụng",
        );
      }
    }

    throw error;
  } finally {
    client.release();
  }
}

// ============================================
// LOGIN MEMBER
// ============================================

/**
 * Đăng nhập bằng email hoặc số điện thoại.
 *
 * Chỉ tài khoản vai_tro = member được sử dụng
 * chức năng đăng nhập Thành viên này.
 */
export async function loginMember(input: LoginInput): Promise<AuthAccount> {
  // ------------------------------------------
  // 1. VALIDATE
  // ------------------------------------------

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

  // ------------------------------------------
  // 2. FIND ACCOUNT
  // ------------------------------------------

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

  // ------------------------------------------
  // 3. CHECK ACCOUNT STATUS
  // ------------------------------------------

  if (!account.trang_thai) {
    throw new AuthServiceError(
      "ACCOUNT_INACTIVE",
      "Tài khoản hiện không hoạt động",
    );
  }

  // ------------------------------------------
  // 4. CHECK ROLE
  // ------------------------------------------

  if (account.vai_tro !== "member") {
    throw new AuthServiceError(
      "FORBIDDEN",
      "Tài khoản không thuộc nhóm Thành viên",
    );
  }

  // ------------------------------------------
  // 5. VERIFY PASSWORD
  // ------------------------------------------

  const isPasswordValid = await verifyPassword(account.mat_khau_hash, matKhau);

  if (!isPasswordValid) {
    throw new AuthServiceError(
      "INVALID_CREDENTIALS",
      "Thông tin đăng nhập hoặc mật khẩu không chính xác",
    );
  }

  // ------------------------------------------
  // 6. CREATE SESSION
  // ------------------------------------------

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

// ============================================
// GET CURRENT MEMBER
// ============================================

/**
 * Lấy tài khoản Thành viên đang đăng nhập
 * kèm hồ sơ thành viên.
 */
export async function getCurrentMember(): Promise<MemberAccount | null> {
  const account = await getCurrentAccount();

  if (!account || account.vai_tro !== "member") {
    return null;
  }

  const result = await db.query(
    `SELECT
      id,
      tai_khoan_id,
      ma_thanh_vien,
      loai_thanh_vien,
      ngay_du_sinh,
      ngay_sinh_cua_be,
      tinh_thanh_dang_song,
      ghi_chu
    FROM public.thanh_vien
    WHERE tai_khoan_id = $1
    LIMIT 1`,
    [account.id],
  );

  const member = result.rows[0] as MemberProfile | undefined;

  return {
    ...account,
    thanh_vien: member ?? null,
  };
}

// ============================================
// LOGOUT MEMBER
// ============================================

/**
 * Đăng xuất Thành viên.
 * Thu hồi session và xóa cookie.
 */
export async function logoutMember(): Promise<void> {
  await destroySession();
}

// ============================================
// GET MEMBER BY ID
// ============================================

/**
 * Lấy hồ sơ Thành viên theo tài khoản.
 *
 * Chỉ dùng phía server.
 * Không sử dụng thay cho kiểm tra quyền truy cập.
 */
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
      tv.ma_thanh_vien,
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
    ma_thanh_vien: row.ma_thanh_vien,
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
