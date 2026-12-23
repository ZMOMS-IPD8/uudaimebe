import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { getCurrentOrderManager } from "@/server/quan-ly-don-hang/auth";
import OrderManagerLoginForm from "./components/OrderManagerLoginForm";

async function OrderManagerLoginContent() {
  await connection();

  const account = await getCurrentOrderManager();

  if (account) {
    redirect("/quan-ly-don-hang");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fcebf2] text-2xl font-bold text-[#d7407a]">
            QL
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Quản lý đơn hàng
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Đăng nhập để quản lý và xử lý đơn giao hàng
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <OrderManagerLoginForm />
        </div>
      </div>
    </main>
  );
}

export default function OrderManagerLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <div className="text-sm text-slate-500">
            Đang tải trang đăng nhập...
          </div>
        </main>
      }
    >
      <OrderManagerLoginContent />
    </Suspense>
  );
}
