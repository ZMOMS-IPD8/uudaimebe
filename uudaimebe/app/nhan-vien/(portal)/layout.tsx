import Image from "next/image";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentStaff } from "@/server/nhan-vien";
import StaffHeader from "./components/StaffHeader";
import StaffSidebar from "./components/StaffSidebar";
import StaffLogoutButton from "./components/StaffLogoutButton";

function StaffLayoutLoading() {
  return (
    <div className="flex min-h-screen bg-background-secondary">
      <div className="hidden w-[260px] shrink-0 border-r border-border bg-sidebar lg:block" />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="h-[68px] border-b border-border bg-white" />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1440px] space-y-5">
            <div className="h-8 w-64 animate-pulse rounded-lg bg-background-tertiary" />
            <div className="h-32 animate-pulse rounded-2xl bg-white" />
            <div className="h-64 animate-pulse rounded-2xl bg-white" />
          </div>
        </main>
      </div>
    </div>
  );
}

async function StaffLayoutContent({ children }: { children: ReactNode }) {
  const staff = await getCurrentStaff();

  if (!staff) {
    redirect("/nhan-vien/dang-nhap");
  }

  return (
    <div className="flex min-h-screen bg-background-secondary">
      {/* Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex">
        <StaffSidebar />
      </div>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[260px]">
        {/* Header */}
        <StaffHeader staff={staff} />

        {/* Main content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-white px-5 py-4 sm:px-8">
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Image
                src="/logo-cdb.png"
                alt="Logo Cộng Đồng Bầu"
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />

              <div>
                <p className="text-xs font-bold text-foreground">
                  Cộng Đồng Bầu
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Chương trình Ưu Đãi Mẹ Bé · © 2026
                </p>
              </div>
            </div>

            <div className="w-full sm:w-auto">
              <StaffLogoutButton />
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function NhanVienLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<StaffLayoutLoading />}>
      <StaffLayoutContent>{children}</StaffLayoutContent>
    </Suspense>
  );
}
