"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function OrderManagerLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);

    try {
      await fetch("/api/quan-ly-don-hang/xac-thuc/dang-xuat", {
        method: "POST",
      });

      router.replace("/quan-ly-don-hang/dang-nhap");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
    >
      {loading ? "Đang thoát..." : "Đăng xuất"}
    </button>
  );
}
