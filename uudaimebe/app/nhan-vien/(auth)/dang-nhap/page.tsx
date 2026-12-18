import Image from "next/image";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import AuthLayout from "../components/AuthLayout";
import StaffLoginForm from "./components/StaffLoginForm";
import { getCurrentStaff } from "@/server/nhan-vien";

function StaffLoginLoading() {
  return (
    <AuthLayout>
      <div className="space-y-5">
        <div className="h-4 w-32 animate-pulse rounded bg-primary-light" />
        <div className="h-9 w-64 animate-pulse rounded bg-background-tertiary" />
        <div className="h-4 w-full animate-pulse rounded bg-background-tertiary" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-background-tertiary" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-primary-light" />
      </div>
    </AuthLayout>
  );
}

async function StaffLoginContent() {
  const staff = await getCurrentStaff();

  if (staff) {
    redirect("/nhan-vien");
  }

  return (
    <AuthLayout>
      <div className="mb-8">
        {/* Mobile brand */}
        <div className="mb-7 flex items-center gap-3 lg:hidden">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-white p-2 shadow-sm">
            <Image
              src="/logo-cdb.png"
              alt="Logo Cộng Đồng Bầu"
              width={48}
              height={48}
              priority
              className="h-full w-full object-contain"
            />
          </div>

          <div>
            <p className="text-sm font-bold tracking-wide text-foreground">
              CỘNG ĐỒNG BẦU
            </p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.13em] text-primary">
              ƯU ĐÃI MẸ BÉ
            </p>
          </div>
        </div>

        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          CHƯƠNG TRÌNH ƯU ĐÃI MẸ BÉ
        </p>

        <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
          Chào mừng trở lại!
        </h2>

        <p className="mt-3 text-sm leading-6 text-text-secondary">
          Đăng nhập bằng tài khoản nhân viên để quản lý thông tin thành viên,
          thẻ thành viên và các hoạt động của chương trình.
        </p>
      </div>

      <StaffLoginForm />

      <div className="mt-8 border-t border-border pt-6 text-center">
        <div className="flex items-center justify-center gap-2">
          <Image
            src="/logo-cdb.png"
            alt="Cộng Đồng Bầu"
            width={24}
            height={24}
            className="h-6 w-6 object-contain"
          />

          <span className="text-xs font-semibold text-foreground">
            Cộng Đồng Bầu
          </span>
        </div>

        <p className="mt-2 text-xs leading-5 text-text-muted">
          © 2026 Ưu Đãi Mẹ Bé.
          <br />
          Chương trình dành cho cộng đồng Cộng Đồng Bầu.
        </p>
      </div>
    </AuthLayout>
  );
}

export default function StaffLoginPage() {
  return (
    <Suspense fallback={<StaffLoginLoading />}>
      <StaffLoginContent />
    </Suspense>
  );
}
