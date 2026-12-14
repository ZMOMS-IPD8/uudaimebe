/**
 * ZMOMS AUTH VALIDATION
 * Nghiệp vụ đăng ký và đăng nhập Thành viên.
 */

// ============================================
// TYPES
// ============================================

export type MemberType = "me_bau" | "me_bim";

export type RegisterInput = {
  hoTen: string;
  email: string;
  soDienThoai: string;
  matKhau: string;
  xacNhanMatKhau: string;
  loaiThanhVien: MemberType;
  ngayDuSinh?: string;
  ngaySinhCuaBe?: string;
  tinhThanhDangSong: string;
};

export type LoginInput = {
  identifier: string;
  matKhau: string;
};

export type ForgotPasswordInput = {
  identifier: string;
};

export type LoginIdentifierType = "email" | "phone";

export type ValidationResult<T> = {
  success: boolean;
  data?: T;
  errors: Record<string, string>;
};

// ============================================
// PROVINCES - 34 ĐƠN VỊ CẤP TỈNH
// ============================================

export const PROVINCES = [
  "An Giang",
  "Bắc Ninh",
  "Cà Mau",
  "Cao Bằng",
  "Cần Thơ",
  "Đà Nẵng",
  "Đắk Lắk",
  "Điện Biên",
  "Đồng Nai",
  "Đồng Tháp",
  "Gia Lai",
  "Hà Nội",
  "Hà Tĩnh",
  "Hải Phòng",
  "Huế",
  "Hưng Yên",
  "Khánh Hòa",
  "Lai Châu",
  "Lâm Đồng",
  "Lạng Sơn",
  "Lào Cai",
  "Nghệ An",
  "Ninh Bình",
  "Phú Thọ",
  "Quảng Ngãi",
  "Quảng Ninh",
  "Quảng Trị",
  "Sơn La",
  "Tây Ninh",
  "Thái Nguyên",
  "Thanh Hóa",
  "Tuyên Quang",
  "Vĩnh Long",
  "Hồ Chí Minh",
] as const;

export type Province = (typeof PROVINCES)[number];

export function isValidProvince(value: string): value is Province {
  return PROVINCES.includes(value as Province);
}

// ============================================
// REGEX
// ============================================

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^0[35789]\d{8}$/;

// ============================================
// NORMALIZE
// ============================================

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s.-]/g, "").trim();
}

export function normalizeFullName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function normalizeLoginIdentifier(identifier: string): string {
  const value = identifier.trim();

  return value.includes("@") ? normalizeEmail(value) : normalizePhone(value);
}

export function getLoginIdentifierType(
  identifier: string,
): LoginIdentifierType {
  return identifier.includes("@") ? "email" : "phone";
}

// ============================================
// DATE HELPERS
// ============================================

/**
 * Chuyển ngày nhập theo DD/MM/YYYY sang YYYY-MM-DD.
 *
 * Ví dụ:
 * 24/07/2027 -> 2027-07-24
 *
 * Trả về null nếu ngày không hợp lệ.
 */
export function parseVietnameseDate(value?: string): string | null {
  if (!value) return null;

  const normalized = value.trim();
  const match = normalized.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (year < 1900 || year > 2100) return null;

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

/**
 * Kiểm tra ngày ISO YYYY-MM-DD.
 */
export function isValidDate(value?: string): boolean {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Lấy ngày hiện tại theo múi giờ Việt Nam.
 * Kết quả YYYY-MM-DD.
 */
function getTodayVietnamDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Ngày dự sinh không được nằm trong quá khứ.
 */
function isTodayOrFuture(value: string): boolean {
  return value >= getTodayVietnamDate();
}

/**
 * Ngày sinh của bé không được nằm trong tương lai.
 */
function isTodayOrPast(value: string): boolean {
  return value <= getTodayVietnamDate();
}

// ============================================
// EMAIL VALIDATION
// ============================================

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);

  if (!normalized) {
    return "Vui lòng nhập email";
  }

  if (normalized.length > 254 || !EMAIL_REGEX.test(normalized)) {
    return "Email không hợp lệ";
  }

  return null;
}

// ============================================
// PHONE VALIDATION
// ============================================

export function validatePhone(phone: string): string | null {
  const normalized = normalizePhone(phone);

  if (!normalized) {
    return "Vui lòng nhập số điện thoại";
  }

  if (!PHONE_REGEX.test(normalized)) {
    return "Số điện thoại phải gồm 10 số và bắt đầu bằng 03, 05, 07, 08 hoặc 09";
  }

  return null;
}

// ============================================
// PASSWORD VALIDATION
// ============================================

export function validatePassword(password: string): string | null {
  if (!password) {
    return "Vui lòng nhập mật khẩu";
  }

  if (password.length < 8) {
    return "Mật khẩu phải có ít nhất 8 ký tự";
  }

  if (password.length > 128) {
    return "Mật khẩu không được vượt quá 128 ký tự";
  }

  return null;
}

// ============================================
// REGISTER VALIDATION
// ============================================

export function validateRegister(
  input: RegisterInput,
): ValidationResult<RegisterInput> {
  const errors: Record<string, string> = {};

  const hoTen = normalizeFullName(input.hoTen ?? "");
  const email = normalizeEmail(input.email ?? "");
  const soDienThoai = normalizePhone(input.soDienThoai ?? "");
  const tinhThanhDangSong = (input.tinhThanhDangSong ?? "").trim();

  // Họ tên
  if (!hoTen) {
    errors.hoTen = "Vui lòng nhập họ và tên";
  } else if (hoTen.length > 150) {
    errors.hoTen = "Họ tên không được vượt quá 150 ký tự";
  }

  // Email
  const emailError = validateEmail(email);

  if (emailError) {
    errors.email = emailError;
  }

  // Số điện thoại
  const phoneError = validatePhone(soDienThoai);

  if (phoneError) {
    errors.soDienThoai = phoneError;
  }

  // Mật khẩu
  const passwordError = validatePassword(input.matKhau ?? "");

  if (passwordError) {
    errors.matKhau = passwordError;
  }

  // Xác nhận mật khẩu
  if (!input.xacNhanMatKhau) {
    errors.xacNhanMatKhau = "Vui lòng xác nhận mật khẩu";
  } else if (input.matKhau !== input.xacNhanMatKhau) {
    errors.xacNhanMatKhau = "Mật khẩu xác nhận không khớp";
  }

  // Loại thành viên
  const isMeBau = input.loaiThanhVien === "me_bau";
  const isMeBim = input.loaiThanhVien === "me_bim";

  if (!isMeBau && !isMeBim) {
    errors.loaiThanhVien = "Vui lòng chọn loại thành viên";
  }

  // Ngày dự sinh
  if (isMeBau) {
    if (!isValidDate(input.ngayDuSinh)) {
      errors.ngayDuSinh = "Ngày dự sinh không hợp lệ";
    } else if (!isTodayOrFuture(input.ngayDuSinh!)) {
      errors.ngayDuSinh = "Ngày dự sinh không được nằm trong quá khứ";
    }
  }

  // Ngày sinh của bé
  if (isMeBim) {
    if (!isValidDate(input.ngaySinhCuaBe)) {
      errors.ngaySinhCuaBe = "Ngày sinh của bé không hợp lệ";
    } else if (!isTodayOrPast(input.ngaySinhCuaBe!)) {
      errors.ngaySinhCuaBe = "Ngày sinh của bé không được nằm trong tương lai";
    }
  }

  // Tỉnh/thành phố
  if (!tinhThanhDangSong) {
    errors.tinhThanhDangSong = "Vui lòng chọn tỉnh/thành đang sống";
  } else if (!isValidProvince(tinhThanhDangSong)) {
    errors.tinhThanhDangSong = "Vui lòng chọn tỉnh/thành phố trong danh sách";
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  const data: RegisterInput = {
    hoTen,
    email,
    soDienThoai,
    matKhau: input.matKhau,
    xacNhanMatKhau: input.xacNhanMatKhau,
    loaiThanhVien: input.loaiThanhVien,
    tinhThanhDangSong,
    ...(isMeBau
      ? { ngayDuSinh: input.ngayDuSinh }
      : { ngaySinhCuaBe: input.ngaySinhCuaBe }),
  };

  return {
    success: true,
    data,
    errors: {},
  };
}

// ============================================
// LOGIN VALIDATION
// ============================================

export function validateLogin(input: LoginInput): ValidationResult<LoginInput> {
  const errors: Record<string, string> = {};

  const identifier = normalizeLoginIdentifier(input.identifier ?? "");
  const matKhau = input.matKhau ?? "";

  if (!identifier) {
    errors.identifier = "Vui lòng nhập email hoặc số điện thoại";
  } else {
    const identifierType = getLoginIdentifierType(identifier);

    if (identifierType === "email") {
      if (validateEmail(identifier)) {
        errors.identifier = "Email đăng nhập không hợp lệ";
      }
    } else if (validatePhone(identifier)) {
      errors.identifier = "Số điện thoại đăng nhập không hợp lệ";
    }
  }

  if (!matKhau) {
    errors.matKhau = "Vui lòng nhập mật khẩu";
  } else if (matKhau.length > 128) {
    errors.matKhau = "Mật khẩu không hợp lệ";
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  return {
    success: true,
    data: {
      identifier,
      matKhau,
    },
    errors: {},
  };
}

// ============================================
// FORGOT PASSWORD VALIDATION
// ============================================

export function validateForgotPassword(
  input: ForgotPasswordInput,
): ValidationResult<ForgotPasswordInput> {
  const errors: Record<string, string> = {};

  const identifier = normalizeLoginIdentifier(input.identifier ?? "");

  if (!identifier) {
    errors.identifier = "Vui lòng nhập email hoặc số điện thoại";
  } else {
    const identifierType = getLoginIdentifierType(identifier);

    if (identifierType === "email") {
      if (validateEmail(identifier)) {
        errors.identifier = "Email không hợp lệ";
      }
    } else if (validatePhone(identifier)) {
      errors.identifier = "Số điện thoại không hợp lệ";
    }
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  return {
    success: true,
    data: { identifier },
    errors: {},
  };
}
