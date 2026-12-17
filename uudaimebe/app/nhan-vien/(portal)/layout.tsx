import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/server/nhan-vien";
import StaffHeader from "./components/StaffHeader";
import StaffSidebar from "./components/StaffSidebar";
import StaffLogoutButton from "./components/StaffLogoutButton";

export default async function NhanVienLayout({
  children,
}: {
  children: ReactNode;
}) {
  const staff = await getCurrentStaff();

  if (!staff) {
    redirect("/nhan-vien/dang-nhap");
  }

  return (
    <div className="flex min-h-screen bg-[#f5f7fb]">
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex">
        <StaffSidebar />
      </div>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[260px]">
        <StaffHeader staff={staff} />

        <main className="flex-1 px-4 py-6 sm:px-7 lg:px-9">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:px-8">
          <p className="text-xs text-slate-400">
            © 2026 ZMoms. All rights reserved.
          </p>
          <div className="w-full sm:w-auto">
            <StaffLogoutButton />
          </div>
        </footer>
      </div>
    </div>
  );
}
