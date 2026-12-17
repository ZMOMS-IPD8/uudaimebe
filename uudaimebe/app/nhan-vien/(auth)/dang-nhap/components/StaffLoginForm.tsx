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

    if (!/^0[35789]\d{8}$/.test(soDienThoai.trim())) {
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
          soDienThoai: soDienThoai.trim(),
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
      <div>
        <label
          htmlFor="soDienThoai"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Số điện thoại
        </label>

        <div className="flex h-12 items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-[#ec068d] focus-within:ring-4 focus-within:ring-pink-50">
          <span className="mr-3 text-slate-400">☎</span>
          <input
            id="soDienThoai"
            type="tel"
            inputMode="numeric"
            autoComplete="username"
            placeholder="Nhập số điện thoại"
            value={soDienThoai}
            onChange={(event) => setSoDienThoai(event.target.value)}
            disabled={loading}
            className="h-full w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-60"
          />
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="matKhau"
            className="block text-sm font-semibold text-slate-700"
          >
            Mật khẩu
          </label>
        </div>

        <div className="flex h-12 items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-[#ec068d] focus-within:ring-4 focus-within:ring-pink-50">
          <span className="mr-3 text-slate-400">●</span>
          <input
            id="matKhau"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            value={matKhau}
            onChange={(event) => setMatKhau(event.target.value)}
            disabled={loading}
            className="h-full w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-60"
          />

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="ml-2 shrink-0 text-xs font-semibold text-slate-400 hover:text-[#102b55]"
          >
            {showPassword ? "Ẩn" : "Hiện"}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex h-12 w-full items-center justify-center rounded-xl bg-[#102b55] px-5 text-sm font-bold text-white shadow-lg shadow-blue-900/10 transition hover:bg-[#173b70] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Đang xác thực..." : "Đăng nhập hệ thống"}
        {!loading && <span className="ml-2">→</span>}
      </button>

      <p className="text-center text-xs leading-5 text-slate-400">
        Tài khoản được cấp bởi quản trị viên hệ thống.
        <br />
        Vui lòng liên hệ quản trị viên nếu bạn gặp sự cố đăng nhập.
      </p>
    </form>
  );
}
