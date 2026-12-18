import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { getCurrentStaff } from "@/server/nhan-vien";

const shortcuts = [
  {
    title: "Thành viên",
    description:
      "Tra cứu hồ sơ, quản lý khách hàng phụ trách và kích hoạt thẻ thành viên.",
    href: "/nhan-vien/thanh-vien",
    icon: "♙",
    color: "bg-primary-light text-primary",
    accent: "group-hover:border-primary/30",
  },
  {
    title: "Đơn giao hàng",
    description:
      "Tra cứu, theo dõi và xử lý các đơn giao hàng thuộc chương trình.",
    href: "/nhan-vien/don-giao-hang",
    icon: "▤",
    color: "bg-info-light text-info",
    accent: "group-hover:border-info/30",
  },
  {
    title: "Giao hàng",
    description: "Theo dõi tiến trình vận chuyển và thông tin giao nhận.",
    href: "/nhan-vien/giao-hang",
    icon: "⇢",
    color: "bg-success-light text-success",
    accent: "group-hover:border-success/30",
  },
];

function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="h-64 rounded-3xl bg-background-tertiary" />

      <section className="space-y-4">
        <div className="h-6 w-48 rounded-lg bg-background-tertiary" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shortcuts.map((item) => (
            <div
              key={item.href}
              className="h-48 rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      </section>

      <div className="h-40 rounded-2xl bg-background-tertiary" />
    </div>
  );
}

async function StaffDashboardContent() {
  const staff = await getCurrentStaff();

  if (!staff) {
    return null;
  }

  const hour = new Date().getHours();

  const greeting =
    hour < 11
      ? "Chào buổi sáng"
      : hour < 18
        ? "Chào buổi chiều"
        : "Chào buổi tối";

  return (
    <div className="space-y-8">
      <section className="relative isolate overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-primary-light/70 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 right-1/4 h-64 w-64 rounded-full bg-primary-soft blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <Image
                src="/logo-cdb.png"
                alt="Cộng Đồng Bầu"
                width={48}
                height={48}
                priority
                className="h-12 w-12 object-contain"
              />

              <div>
                <p className="text-sm font-bold tracking-wide text-text-primary">
                  CỘNG ĐỒNG BẦU
                </p>
                <p className="mt-0.5 text-[11px] font-semibold tracking-[0.14em] text-primary">
                  ƯU ĐÃI MẸ BÉ
                </p>
              </div>
            </div>

            <p className="mt-8 text-sm font-semibold text-primary">
              KHÔNG GIAN LÀM VIỆC NHÂN VIÊN
            </p>

            <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-text-primary sm:text-3xl">
              {greeting}, {staff.ho_ten}!
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-text-secondary">
              Chào mừng bạn đến với hệ thống quản lý Ưu Đãi Mẹ Bé. Cùng đồng
              hành, kết nối và mang đến những quyền lợi thiết thực cho mẹ và bé
              trong cộng đồng Cộng Đồng Bầu.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-success/15 bg-success-light px-3.5 py-2 text-xs font-semibold text-success">
              <span className="h-2 w-2 rounded-full bg-success" />
              Tài khoản đang hoạt động
            </div>
          </div>

          <div className="relative hidden shrink-0 items-center justify-center lg:flex">
            <div className="flex h-44 w-44 items-center justify-center rounded-full bg-primary-soft">
              <div className="flex h-32 w-32 items-center justify-center rounded-full bg-card shadow-md">
                <Image
                  src="/logo-cdb.png"
                  alt="Logo Cộng Đồng Bầu"
                  width={100}
                  height={100}
                  className="h-24 w-24 object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-text-primary">
            Không gian làm việc
          </h2>

          <p className="mt-1 text-sm text-text-secondary">
            Chọn chức năng bạn muốn thực hiện.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shortcuts.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`group rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg ${item.accent}`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${item.color}`}
              >
                {item.icon}
              </div>

              <h3 className="mt-5 font-bold text-text-primary transition group-hover:text-primary">
                {item.title}
              </h3>

              <p className="mt-2 min-h-10 text-sm leading-6 text-text-secondary">
                {item.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs font-semibold text-text-secondary transition group-hover:text-primary">
                <span>Truy cập chức năng</span>

                <span className="text-lg transition group-hover:translate-x-1">
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-text-primary">Thông tin tài khoản</h2>

            <p className="mt-1 text-xs text-text-muted">
              Thông tin tài khoản nhân viên đang đăng nhập.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-success-light px-3 py-1.5 text-xs font-semibold text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Đang hoạt động
          </span>
        </div>

        <div className="mt-6 grid gap-5 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-text-muted">Họ và tên</p>

            <p className="mt-1.5 text-sm font-semibold text-text-primary">
              {staff.ho_ten || "Chưa cập nhật"}
            </p>
          </div>

          <div>
            <p className="text-xs text-text-muted">Số điện thoại</p>

            <p className="mt-1.5 text-sm font-semibold text-text-primary">
              {staff.so_dien_thoai || "Chưa cập nhật"}
            </p>
          </div>

          <div>
            <p className="text-xs text-text-muted">Vai trò</p>

            <p className="mt-1.5 text-sm font-semibold text-text-primary">
              Nhân viên Cộng Đồng Bầu
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function StaffDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <StaffDashboardContent />
    </Suspense>
  );
}
