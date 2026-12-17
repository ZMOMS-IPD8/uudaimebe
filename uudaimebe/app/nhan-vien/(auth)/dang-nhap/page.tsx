import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthLayout from "../components/AuthLayout";
import StaffLoginForm from "./components/StaffLoginForm";
import { getCurrentStaff } from "@/server/nhan-vien";

function StaffLoginLoading() {
  return (
    <AuthLayout>
      <div className="space-y-5">
        <div className="h-4 w-32 animate-pulse rounded bg-pink-100" />
        <div className="h-9 w-64 animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-pink-100" />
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
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-2xl font-black text-[#ec068d] lg:hidden">
          Z
        </div>

        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#ec068d]">
          Employee Portal
        </p>

        <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#102b55]">
          Chào mừng trở lại!
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Đăng nhập bằng tài khoản nhân viên để tiếp tục công việc của bạn.
        </p>
      </div>

      <StaffLoginForm />

      <div className="mt-8 border-t border-slate-100 pt-6 text-center">
        <p className="text-xs text-slate-400">
          © 2026 ZMoms. Internal Management System.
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
