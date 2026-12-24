"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/quan-tri/xac-thuc/dang-xuat", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Không thể đăng xuất.");
        return;
      }

      router.replace("/quan-tri/dang-nhap");
      router.refresh();
    } catch {
      setError("Không thể kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-[#D7407A] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="M16 17l5-5-5-5M21 12H9" />
        </svg>

        {loading ? "Đang đăng xuất..." : "Đăng xuất"}
      </button>

      {error && (
        <p
          role="alert"
          className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-rose-100 bg-white p-2 text-xs text-rose-600 shadow-lg"
        >
          {error}
        </p>
      )}
    </div>
  );
}
