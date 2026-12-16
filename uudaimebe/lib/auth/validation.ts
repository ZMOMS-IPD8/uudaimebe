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

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/;

const PHONE_REGEX = /^0[35789]\d{8}$/;
const PHONE_LIKE_EMAIL_USERNAME = /^\d{9,11}$/;

const INVALID_EMAIL_DOMAINS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.cmo": "gmail.com",
  "gmail.om": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.vn": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "yahoo.cmo": "yahoo.com",
  "yahoo.om": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmil.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outloo.com": "outlook.com",
  "outlook.con": "outlook.com",
  "icloud.con": "icloud.com",
  "iclould.com": "icloud.com",
  "protonmai.com": "protonmail.com",
};

const MIN_PREGNANCY_WEEKS = 26;
const DAYS_PER_WEEK = 7;
const MIN_DUE_DATE_DAYS = MIN_PREGNANCY_WEEKS * DAYS_PER_WEEK;
const MAX_BABY_AGE_MONTHS = 3;

export function isValidProvince(value: string): value is Province {
  return PROVINCES.includes(value as Province);
}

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

export function getTodayDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDays(value: string, days: number): string {
  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
}

function subtractMonths(value: string, months: number): string {
  const [year, month, day] = value.split("-").map(Number);

  const targetMonthIndex = month - 1 - months;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;

  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetYear, normalizedMonth + 1, 0),
  ).getUTCDate();

  const targetDay = Math.min(day, lastDayOfTargetMonth);

  return [
    String(targetYear).padStart(4, "0"),
    String(normalizedMonth + 1).padStart(2, "0"),
    String(targetDay).padStart(2, "0"),
  ].join("-");
}

function isValidDueDate(value: string): boolean {
  const today = getTodayDate();
  const minimumDueDate = addDays(today, MIN_DUE_DATE_DAYS);

  return value >= minimumDueDate;
}

function isValidBabyBirthDate(value: string): boolean {
  const today = getTodayDate();
  const earliestBirthDate = subtractMonths(today, MAX_BABY_AGE_MONTHS);

  return value >= earliestBirthDate && value <= today;
}

function validateEmailDomain(domain: string): string | null {
  if (INVALID_EMAIL_DOMAINS[domain]) {
    return `Tên miền email không chính xác. Bạn có muốn sử dụng ${INVALID_EMAIL_DOMAINS[domain]} không?`;
  }

  const labels = domain.split(".");

  if (labels.length < 2) {
    return "Tên miền email không hợp lệ";
  }

  const topLevelDomain = labels[labels.length - 1];

  if (!/^[a-zA-Z]{2,63}$/.test(topLevelDomain)) {
    return "Phần đuôi tên miền email không hợp lệ";
  }

  return null;
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);

  if (!normalized) {
    return "Vui lòng nhập email";
  }

  if (normalized.length > 254 || !EMAIL_REGEX.test(normalized)) {
    return "Email không đúng định dạng. Vui lòng kiểm tra lại";
  }

  const [username, domain] = normalized.split("@");

  if (PHONE_LIKE_EMAIL_USERNAME.test(username)) {
    return "Email không được sử dụng số điện thoại làm tên tài khoản";
  }

  if (
    username.startsWith(".") ||
    username.endsWith(".") ||
    username.includes("..")
  ) {
    return "Tên tài khoản email không hợp lệ";
  }

  const domainError = validateEmailDomain(domain);

  if (domainError) {
    return domainError;
  }

  return null;
}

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

export function validateRegister(
  input: RegisterInput,
): ValidationResult<RegisterInput> {
  const errors: Record<string, string> = {};

  const hoTen = normalizeFullName(input.hoTen ?? "");
  const email = normalizeEmail(input.email ?? "");
  const soDienThoai = normalizePhone(input.soDienThoai ?? "");
  const tinhThanhDangSong = (input.tinhThanhDangSong ?? "").trim();

  if (!hoTen) {
    errors.hoTen = "Vui lòng nhập họ và tên";
  } else if (hoTen.length > 150) {
    errors.hoTen = "Họ tên không được vượt quá 150 ký tự";
  }

  const emailError = validateEmail(email);

  if (emailError) {
    errors.email = emailError;
  }

  const phoneError = validatePhone(soDienThoai);

  if (phoneError) {
    errors.soDienThoai = phoneError;
  }

  const passwordError = validatePassword(input.matKhau ?? "");

  if (passwordError) {
    errors.matKhau = passwordError;
  }

  if (!input.xacNhanMatKhau) {
    errors.xacNhanMatKhau = "Vui lòng xác nhận mật khẩu";
  } else if (input.matKhau !== input.xacNhanMatKhau) {
    errors.xacNhanMatKhau = "Mật khẩu xác nhận không khớp";
  }

  const isMeBau = input.loaiThanhVien === "me_bau";
  const isMeBim = input.loaiThanhVien === "me_bim";

  if (!isMeBau && !isMeBim) {
    errors.loaiThanhVien = "Vui lòng chọn loại thành viên";
  }

  if (isMeBau) {
    if (!isValidDate(input.ngayDuSinh)) {
      errors.ngayDuSinh = "Ngày dự sinh không hợp lệ";
    } else if (!isValidDueDate(input.ngayDuSinh!)) {
      errors.ngayDuSinh =
        "Ngày dự sinh phải cách ngày đăng ký ít nhất 26 tuần (182 ngày)";
    }
  }

  if (isMeBim) {
    if (!isValidDate(input.ngaySinhCuaBe)) {
      errors.ngaySinhCuaBe = "Ngày sinh của bé không hợp lệ";
    } else if (!isValidBabyBirthDate(input.ngaySinhCuaBe!)) {
      errors.ngaySinhCuaBe = "Chỉ tiếp nhận bé từ 3 tháng tuổi trở xuống";
    }
  }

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

export function validateLogin(input: LoginInput): ValidationResult<LoginInput> {
  const errors: Record<string, string> = {};

  const identifier = normalizeLoginIdentifier(input.identifier ?? "");
  const matKhau = input.matKhau ?? "";

  if (!identifier) {
    errors.identifier = "Vui lòng nhập email hoặc số điện thoại";
  } else {
    const identifierType = getLoginIdentifierType(identifier);

    if (identifierType === "email") {
      const emailError = validateEmail(identifier);

      if (emailError) {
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
      const emailError = validateEmail(identifier);

      if (emailError) {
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
