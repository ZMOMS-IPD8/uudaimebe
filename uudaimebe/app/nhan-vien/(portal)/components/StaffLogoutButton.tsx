"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function StaffLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) return;

    setLoading(true);

    try {
      const response = await fetch("/api/nhan-vien/xac-thuc/dang-xuat", {
        method: "POST",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("LOGOUT_FAILED");
      }

      router.replace("/nhan-vien/dang-nhap");
      router.refresh();
    } catch {
      setLoading(false);
      window.alert("Không thể đăng xuất. Vui lòng thử lại.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className="text-lg">↪</span>
      {loading ? "Đang đăng xuất..." : "Đăng xuất"}
    </button>
  );
}
