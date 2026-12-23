import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentStaff } from "@/server/nhan-vien";
import StaffDashboard from "./components/StaffDashboard";

function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-28 rounded-2xl bg-background-tertiary" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl border border-border bg-card"
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="h-80 rounded-2xl bg-background-tertiary" />
        <div className="h-80 rounded-2xl bg-background-tertiary" />
      </div>
    </div>
  );
}

async function StaffDashboardContent() {
  const staff = await getCurrentStaff();

  if (!staff) {
    redirect("/nhan-vien/dang-nhap");
  }

  return <StaffDashboard staffName={staff.ho_ten || "Nhân viên"} />;
}

export default function StaffDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <StaffDashboardContent />
    </Suspense>
  );
}
