"use client";

import Link from "next/link";
import { PROVINCES } from "@/lib/auth/validation";

export type MemberType = "me_bau" | "me_bim";

export type FormData = {
  hoTen: string;
  email: string;
  soDienThoai: string;
  matKhau: string;
  xacNhanMatKhau: string;
  loaiThanhVien: MemberType;
  ngayDuSinh: string;
  ngaySinhCuaBe: string;
  tinhThanhDangSong: string;
};

export type FormErrors = Partial<Record<keyof FormData, string>>;

type RegisterFieldsProps = {
  form: FormData;
  errors: FormErrors;
  message: string;
  loading: boolean;
  agreeTerms: boolean;
  showPassword: boolean;
  showConfirmPassword: boolean;
  updateField: <K extends keyof FormData>(field: K, value: FormData[K]) => void;
  changeMemberType: (type: MemberType) => void;
  setAgreeTerms: (value: boolean) => void;
  setShowPassword: (value: boolean) => void;
  setShowConfirmPassword: (value: boolean) => void;
};

export default function RegisterFields({
  form,
  errors,
  message,
  loading,
  agreeTerms,
  showPassword,
  showConfirmPassword,
  updateField,
  changeMemberType,
  setAgreeTerms,
  setShowPassword,
  setShowConfirmPassword,
}: RegisterFieldsProps) {
  const inputClass =
    "w-full rounded-xl border border-[#ead9e1] bg-white px-4 py-3 text-sm text-[#49343d] outline-none transition placeholder:text-[#b9a5ae] focus:border-[#ec3681] focus:ring-4 focus:ring-[#ec3681]/10 disabled:cursor-not-allowed disabled:bg-gray-50";

  const labelClass = "mb-1.5 block text-sm font-semibold text-[#634451]";

  const errorClass = "mt-1 text-xs text-red-500";

  return (
    <div>
      {/* HEADING */}
      <div className="mb-6">
        <span className="mb-2 inline-flex rounded-full bg-[#fff0f5] px-3 py-1 text-xs font-bold text-[#d52e73]">
          ZMOMS MEMBER
        </span>

        <h1 className="text-2xl font-extrabold text-[#a91f55] sm:text-3xl">
          Đăng ký thành viên
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#8b707c]">
          Tạo tài khoản để kết nối cộng đồng và khám phá những quyền lợi dành
          riêng cho mẹ và bé.
        </p>
      </div>

      <div className="space-y-4">
        {/* HỌ TÊN */}
        <div>
          <label htmlFor="hoTen" className={labelClass}>
            Họ và tên *
          </label>

          <input
            id="hoTen"
            name="hoTen"
            type="text"
            className={inputClass}
            placeholder="Nhập họ và tên của bạn"
            value={form.hoTen}
            onChange={(e) => updateField("hoTen", e.target.value)}
            autoComplete="name"
            maxLength={150}
            required
            disabled={loading}
          />

          {errors.hoTen && <p className={errorClass}>{errors.hoTen}</p>}
        </div>

        {/* EMAIL */}
        <div>
          <label htmlFor="email" className={labelClass}>
            Email *
          </label>

          <input
            id="email"
            name="email"
            type="email"
            className={inputClass}
            placeholder="example@email.com"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            autoComplete="email"
            maxLength={254}
            required
            disabled={loading}
          />

          {errors.email && <p className={errorClass}>{errors.email}</p>}
        </div>

        {/* PHONE */}
        <div>
          <label htmlFor="soDienThoai" className={labelClass}>
            Số điện thoại *
          </label>

          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#c47a98]"
            >
              ☎
            </span>

            <input
              id="soDienThoai"
              name="soDienThoai"
              type="tel"
              inputMode="numeric"
              className={`${inputClass} pl-10`}
              placeholder="Nhập số điện thoại"
              value={form.soDienThoai}
              onChange={(e) =>
                updateField(
                  "soDienThoai",
                  e.target.value.replace(/\D/g, "").slice(0, 10),
                )
              }
              autoComplete="tel"
              maxLength={10}
              required
              disabled={loading}
            />
          </div>

          {errors.soDienThoai && (
            <p className={errorClass}>{errors.soDienThoai}</p>
          )}
        </div>

        {/* PASSWORD */}
        <div>
          <label htmlFor="matKhau" className={labelClass}>
            Tạo mật khẩu *
          </label>

          <div className="relative">
            <input
              id="matKhau"
              name="matKhau"
              type={showPassword ? "text" : "password"}
              className={`${inputClass} pr-14`}
              placeholder="Tối thiểu 8 ký tự"
              value={form.matKhau}
              onChange={(e) => updateField("matKhau", e.target.value)}
              autoComplete="new-password"
              maxLength={128}
              required
              disabled={loading}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#c45b83]"
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {showPassword ? "Ẩn" : "Hiện"}
            </button>
          </div>

          {errors.matKhau && <p className={errorClass}>{errors.matKhau}</p>}
        </div>

        {/* CONFIRM PASSWORD */}
        <div>
          <label htmlFor="xacNhanMatKhau" className={labelClass}>
            Xác nhận mật khẩu *
          </label>

          <div className="relative">
            <input
              id="xacNhanMatKhau"
              name="xacNhanMatKhau"
              type={showConfirmPassword ? "text" : "password"}
              className={`${inputClass} pr-14`}
              placeholder="Nhập lại mật khẩu"
              value={form.xacNhanMatKhau}
              onChange={(e) => updateField("xacNhanMatKhau", e.target.value)}
              autoComplete="new-password"
              maxLength={128}
              required
              disabled={loading}
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#c45b83]"
              aria-label={
                showConfirmPassword
                  ? "Ẩn mật khẩu xác nhận"
                  : "Hiện mật khẩu xác nhận"
              }
            >
              {showConfirmPassword ? "Ẩn" : "Hiện"}
            </button>
          </div>

          {errors.xacNhanMatKhau && (
            <p className={errorClass}>{errors.xacNhanMatKhau}</p>
          )}
        </div>

        {/* MEMBER TYPE */}
        <div>
          <label className={labelClass}>Bạn hiện là *</label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => changeMemberType("me_bau")}
              disabled={loading}
              aria-pressed={form.loaiThanhVien === "me_bau"}
              className={`rounded-xl border px-3 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                form.loaiThanhVien === "me_bau"
                  ? "border-[#ec3681] bg-[#fff0f5] text-[#c52264]"
                  : "border-[#ead9e1] text-[#8b707c] hover:border-[#ec3681]"
              }`}
            >
              ♡ Mẹ bầu
            </button>

            <button
              type="button"
              onClick={() => changeMemberType("me_bim")}
              disabled={loading}
              aria-pressed={form.loaiThanhVien === "me_bim"}
              className={`rounded-xl border px-3 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                form.loaiThanhVien === "me_bim"
                  ? "border-[#ec3681] bg-[#fff0f5] text-[#c52264]"
                  : "border-[#ead9e1] text-[#8b707c] hover:border-[#ec3681]"
              }`}
            >
              ♡ Mẹ bỉm
            </button>
          </div>

          {errors.loaiThanhVien && (
            <p className={errorClass}>{errors.loaiThanhVien}</p>
          )}
        </div>

        {/* NGÀY DỰ SINH - MẸ BẦU */}
        {form.loaiThanhVien === "me_bau" && (
          <div>
            <label htmlFor="ngayDuSinh" className={labelClass}>
              Ngày dự sinh *
            </label>

            <input
              id="ngayDuSinh"
              name="ngayDuSinh"
              type="date"
              value={form.ngayDuSinh}
              onChange={(e) => updateField("ngayDuSinh", e.target.value)}
              required
              disabled={loading}
              className={`${inputClass} cursor-pointer`}
            />

            <p className="mt-1 text-xs text-[#a58b97]">
              Chọn ngày dự sinh của bé theo lịch.
            </p>

            {errors.ngayDuSinh && (
              <p className={errorClass}>{errors.ngayDuSinh}</p>
            )}
          </div>
        )}

        {/* NGÀY SINH CỦA BÉ - MẸ BỈM */}
        {form.loaiThanhVien === "me_bim" && (
          <div>
            <label htmlFor="ngaySinhCuaBe" className={labelClass}>
              Ngày sinh của bé *
            </label>

            <input
              id="ngaySinhCuaBe"
              name="ngaySinhCuaBe"
              type="date"
              value={form.ngaySinhCuaBe}
              onChange={(e) => updateField("ngaySinhCuaBe", e.target.value)}
              required
              disabled={loading}
              className={`${inputClass} cursor-pointer`}
            />

            <p className="mt-1 text-xs text-[#a58b97]">
              Chọn ngày sinh của bé theo lịch.
            </p>

            {errors.ngaySinhCuaBe && (
              <p className={errorClass}>{errors.ngaySinhCuaBe}</p>
            )}
          </div>
        )}

        {/* PROVINCE */}
        <div>
          <label htmlFor="tinhThanhDangSong" className={labelClass}>
            Tỉnh/Thành phố đang sống *
          </label>

          <select
            id="tinhThanhDangSong"
            name="tinhThanhDangSong"
            className={`${inputClass} ${
              form.tinhThanhDangSong ? "" : "text-[#b9a5ae]"
            }`}
            value={form.tinhThanhDangSong}
            onChange={(e) => updateField("tinhThanhDangSong", e.target.value)}
            required
            disabled={loading}
          >
            <option value="">-- Chọn tỉnh/thành phố --</option>

            {PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>

          {errors.tinhThanhDangSong && (
            <p className={errorClass}>{errors.tinhThanhDangSong}</p>
          )}
        </div>

        {/* TERMS */}
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 pt-1">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              disabled={loading}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#ec3681]"
            />

            <span className="text-xs leading-5 text-[#826b76]">
              Tôi đã đọc và đồng ý với{" "}
              <Link
                href="/dieu-khoan"
                className="font-semibold text-[#cf2d70] underline"
              >
                Điều khoản sử dụng
              </Link>{" "}
              và{" "}
              <Link
                href="/chinh-sach-bao-mat"
                className="font-semibold text-[#cf2d70] underline"
              >
                Chính sách quyền riêng tư
              </Link>
              .
            </span>
          </label>
        </div>

        {/* MESSAGE */}
        {message && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {message}
          </div>
        )}
      </div>

      {/* LOGIN LINK */}
      <p className="mt-6 text-center text-sm text-[#8b707c]">
        Bạn đã có tài khoản?{" "}
        <Link
          href="/thanh-vien/dang-nhap"
          className="font-bold text-[#d52e73] hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
