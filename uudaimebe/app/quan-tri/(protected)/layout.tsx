import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/session";

async function AdminContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let account;

  try {
    account = await requireRole(["admin"]);
  } catch {
    redirect("/quan-tri/dang-nhap");
  }

  return (
    <div className="min-h-screen bg-[#F8F8FA]">
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7407A] text-lg font-bold text-white">
              Z
            </div>

            <div>
              <p className="text-base font-bold text-[#172B4D]">Ưu Đãi Mẹ Bé</p>
              <p className="text-xs text-gray-500">Hệ thống quản trị</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#172B4D]">
                {account.ho_ten}
              </p>
              <p className="text-xs text-gray-500">Quản trị viên</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCE7EF] text-sm font-bold text-[#D7407A]">
              {account.ho_ten?.trim().charAt(0).toUpperCase() || "A"}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8F8FA]">
          <p className="text-sm text-gray-500">
            Đang kiểm tra quyền truy cập...
          </p>
        </div>
      }
    >
      <AdminContent>{children}</AdminContent>
    </Suspense>
  );
}
