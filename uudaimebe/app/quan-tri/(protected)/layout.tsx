import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { requireRole } from "@/lib/auth/session";

import AdminSidebar from "./components/layout/AdminSidebar";
import AdminHeader from "./components/layout/AdminHeader";

async function AdminContent({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  let account;

  try {
    account = await requireRole(["quan_tri"]);
  } catch {
    redirect("/quan-tri/dang-nhap");
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC]">
      <AdminSidebar />

      <div className="min-h-screen lg:pl-[260px]">
        <AdminHeader account={account} />

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white px-6 py-4 lg:px-8">
          <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-2 text-xs text-slate-400 sm:flex-row">
            <p>© 2026 Ưu Đãi Mẹ Bé. Đã đăng ký bản quyền.</p>
            <p>Hệ thống quản trị Zmoms</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8F9FC]">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#D7407A] border-t-transparent" />
            <p className="mt-3 text-sm text-slate-500">
              Đang kiểm tra quyền truy cập...
            </p>
          </div>
        </div>
      }
    >
      <AdminContent>{children}</AdminContent>
    </Suspense>
  );
}
