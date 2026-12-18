"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function StaffLoginForm() {
  const router = useRouter();

  const [soDienThoai, setSoDienThoai] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const phone = soDienThoai.trim();

    if (!/^0[35789]\d{8}$/.test(phone)) {
      setError("Vui lòng nhập số điện thoại hợp lệ.");
      return;
    }

    if (!matKhau) {
      setError("Vui lòng nhập mật khẩu.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/nhan-vien/xac-thuc/dang-nhap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          soDienThoai: phone,
          matKhau,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Không thể đăng nhập. Vui lòng thử lại.");
        return;
      }

      router.replace("/nhan-vien");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Phone */}
      <div>
        <label
          htmlFor="soDienThoai"
          className="mb-2 block text-sm font-semibold text-foreground"
        >
          Số điện thoại
        </label>

        <div className="flex h-12 items-center rounded-xl border border-input bg-white px-4 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="mr-3 h-5 w-5 shrink-0 text-text-muted"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path
              d="M5 3.5h3l1.5 4-2 1.5a15 15 0 0 0 7.5 7.5l1.5-2 4 1.5v3c0 1.1-.9 2-2 2C10 20.5 3.5 14 3.5 5.5c0-1.1.4-2 1.5-2Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <input
            id="soDienThoai"
            type="tel"
            inputMode="numeric"
            autoComplete="username"
            placeholder="Nhập số điện thoại"
            value={soDienThoai}
            onChange={(event) => setSoDienThoai(event.target.value)}
            disabled={loading}
            className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-text-muted disabled:opacity-60"
          />
        </div>
      </div>

      {/* Password */}
      <div>
        <label
          htmlFor="matKhau"
          className="mb-2 block text-sm font-semibold text-foreground"
        >
          Mật khẩu
        </label>

        <div className="flex h-12 items-center rounded-xl border border-input bg-white px-4 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="mr-3 h-5 w-5 shrink-0 text-text-muted"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" />
          </svg>

          <input
            id="matKhau"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            value={matKhau}
            onChange={(event) => setMatKhau(event.target.value)}
            disabled={loading}
            className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-text-muted disabled:opacity-60"
          />

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            disabled={loading}
            className="ml-2 shrink-0 text-xs font-semibold text-text-muted transition hover:text-primary disabled:opacity-50"
          >
            {showPassword ? "Ẩn" : "Hiện"}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="flex h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-md shadow-primary/15 transition hover:bg-primary-hover active:bg-primary-active disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Đang xác thực..." : "Đăng nhập hệ thống"}

        {!loading && <span className="ml-2 text-lg">→</span>}
      </button>

      {/* Support */}
      <p className="text-center text-xs leading-6 text-text-muted">
        Tài khoản được cấp bởi quản trị viên chương trình.
        <br />
        Vui lòng liên hệ quản trị viên nếu bạn gặp sự cố đăng nhập.
      </p>
    </form>
  );
}
