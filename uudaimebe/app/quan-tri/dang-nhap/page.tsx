import Image from "next/image";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import AuthLayout from "@/app/nhan-vien/(auth)/components/AuthLayout";
import { getCurrentAdmin } from "@/server/quan-tri";
import AdminLoginForm from "./components/AdminLoginForm";

function AdminLoginLoading() {
  return (
    <AuthLayout>
      <div className="space-y-5">
        <div className="h-4 w-40 animate-pulse rounded bg-primary-light" />
        <div className="h-9 w-64 animate-pulse rounded bg-background-tertiary" />
        <div className="h-4 w-full animate-pulse rounded bg-background-tertiary" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-background-tertiary" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-primary-light" />
      </div>
    </AuthLayout>
  );
}

async function AdminLoginContent() {
  const admin = await getCurrentAdmin();

  if (admin) {
    redirect("/quan-tri");
  }

  return (
    <AuthLayout>
      <div className="mb-8">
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
          QUẢN TRỊ HỆ THỐNG
        </p>

        <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
          Chào mừng trở lại!
        </h2>

        <p className="mt-3 text-sm leading-6 text-text-secondary">
          Đăng nhập bằng tài khoản quản trị để quản lý thành viên, thẻ thành
          viên, sản phẩm, quyền lợi và hoạt động vận hành của chương trình.
        </p>
      </div>

      <AdminLoginForm />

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
          Hệ thống quản trị chương trình Cộng Đồng Bầu.
        </p>
      </div>
    </AuthLayout>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<AdminLoginLoading />}>
      <AdminLoginContent />
    </Suspense>
  );
}
