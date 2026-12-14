"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

type LoginErrors = {
  identifier?: string;
  matKhau?: string;
};

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [identifier, setIdentifier] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [message, setMessage] = useState("");

  const inputClass =
    "w-full rounded-xl border border-[#ead9e1] bg-white px-4 py-3.5 text-sm text-[#49343d] outline-none transition placeholder:text-[#b9a5ae] focus:border-[#ec3681] focus:ring-4 focus:ring-[#ec3681]/10";

  const labelClass = "mb-1.5 block text-sm font-semibold text-[#634451]";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrors({});
    setMessage("");

    const nextErrors: LoginErrors = {};

    if (!identifier.trim()) {
      nextErrors.identifier = "Vui lòng nhập email hoặc số điện thoại.";
    }

    if (!matKhau) {
      nextErrors.matKhau = "Vui lòng nhập mật khẩu.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/thanh-vien/xac-thuc/dang-nhap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          identifier: identifier.trim(),
          matKhau,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.errors && typeof result.errors === "object") {
          setErrors(result.errors);
        }

        setMessage(
          result.message ||
            "Thông tin đăng nhập không chính xác. Vui lòng thử lại.",
        );
        return;
      }

      router.replace("/thanh-vien");
      router.refresh();
    } catch {
      setMessage("Không thể kết nối máy chủ. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {/* Heading */}
      <div className="mb-8">
        <span className="mb-3 inline-flex rounded-full bg-[#fff0f5] px-3 py-1 text-xs font-bold tracking-wide text-[#d52e73]">
          ZMOMS MEMBER
        </span>

        <h1 className="text-2xl font-extrabold text-[#a91f55] sm:text-3xl">
          Chào mừng bạn trở lại!
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#8b707c]">
          Đăng nhập để tiếp tục hành trình kết nối và khám phá những quyền lợi
          dành riêng cho mẹ và bé.
        </p>
      </div>

      {/* Registration success */}
      {searchParams.get("registered") === "1" && (
        <div className="mb-5 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
          Đăng ký tài khoản thành công! Bạn có thể đăng nhập ngay.
        </div>
      )}

      {/* Login form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email / Phone */}
        <div>
          <label className={labelClass}>Email hoặc số điện thoại *</label>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#c47a98]">
              ☎
            </span>

            <input
              type="text"
              autoComplete="username"
              className={`${inputClass} pl-11`}
              placeholder="Nhập email hoặc số điện thoại"
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  identifier: undefined,
                }));
                setMessage("");
              }}
            />
          </div>

          {errors.identifier && (
            <p className="mt-1.5 text-xs text-red-500">{errors.identifier}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label className={labelClass}>Mật khẩu *</label>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#c47a98]">
              ♙
            </span>

            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className={`${inputClass} pl-11 pr-16`}
              placeholder="Nhập mật khẩu"
              value={matKhau}
              onChange={(event) => {
                setMatKhau(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  matKhau: undefined,
                }));
                setMessage("");
              }}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#c45b83] hover:text-[#d52e73]"
            >
              {showPassword ? "Ẩn" : "Hiện"}
            </button>
          </div>

          {errors.matKhau && (
            <p className="mt-1.5 text-xs text-red-500">{errors.matKhau}</p>
          )}
        </div>

        {/* Remember & Forgot password */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#826b76]">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 rounded accent-[#ec3681]"
            />
            Ghi nhớ đăng nhập
          </label>

          <Link
            href="/thanh-vien/quen-mat-khau"
            className="text-sm font-semibold text-[#d52e73] hover:underline"
          >
            Quên mật khẩu?
          </Link>
        </div>

        {/* Error message */}
        {message && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            {message}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-gradient-to-r from-[#f0448b] to-[#d91f70] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#ec3681]/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </form>

      {/* Register link */}
      <div className="mt-7 text-center">
        <p className="text-sm text-[#8b707c]">Bạn chưa có tài khoản?</p>

        <Link
          href="/thanh-vien/dang-ky"
          className="mt-2 inline-flex items-center justify-center rounded-full border border-[#ec3681] px-6 py-2.5 text-sm font-bold text-[#d52e73] transition hover:bg-[#fff0f5]"
        >
          Đăng ký thành viên
        </Link>
      </div>
    </div>
  );
}
