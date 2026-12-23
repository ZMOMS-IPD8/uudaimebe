"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function OrderManagerLoginForm() {
  const router = useRouter();

  const [soDienThoai, setSoDienThoai] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/quan-ly-don-hang/xac-thuc/dang-nhap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          soDienThoai,
          matKhau,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message ?? "Đăng nhập thất bại.");
        return;
      }

      router.replace("/quan-ly-don-hang");
      router.refresh();
    } catch {
      setError("Không thể kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Số điện thoại
        </label>
        <input
          type="tel"
          value={soDienThoai}
          onChange={(event) => setSoDienThoai(event.target.value)}
          placeholder="Nhập số điện thoại"
          autoComplete="username"
          required
          className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-[#d7407a] focus:ring-2 focus:ring-[#fcebf2]"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Mật khẩu
        </label>
        <input
          type="password"
          value={matKhau}
          onChange={(event) => setMatKhau(event.target.value)}
          placeholder="Nhập mật khẩu"
          autoComplete="current-password"
          required
          className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-[#d7407a] focus:ring-2 focus:ring-[#fcebf2]"
        />
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="h-12 w-full rounded-xl bg-[#d7407a] text-sm font-semibold text-white transition hover:bg-[#c33169] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </form>
  );
}
