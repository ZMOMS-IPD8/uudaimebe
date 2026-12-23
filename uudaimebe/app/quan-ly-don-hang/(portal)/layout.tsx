import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { getCurrentOrderManager } from "@/server/quan-ly-don-hang";
import OrderManagerHeader from "./components/OrderManagerHeader";
import OrderManagerSidebar from "./components/OrderManagerSidebar";

async function OrderManagerLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  const account = await getCurrentOrderManager();

  if (!account) {
    redirect("/quan-ly-don-hang/dang-nhap");
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <OrderManagerSidebar />
      <div className="min-h-screen lg:pl-64">
        <OrderManagerHeader name={account.ho_ten} />
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function OrderManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
          Đang tải...
        </div>
      }
    >
      <OrderManagerLayoutContent>{children}</OrderManagerLayoutContent>
    </Suspense>
  );
}
