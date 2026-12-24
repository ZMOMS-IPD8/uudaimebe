import type { ReactNode } from "react";

import AdminPageHeader from "./components/common/AdminPageHeader";
import AdminStatCard from "./components/common/AdminStatCard";
import AdminModuleCard from "./components/common/AdminModuleCard";

function DashboardIcon({ type }: { type: string }) {
  const paths: Record<string, ReactNode> = {
    members: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-2a6 6 0 0 1 12 0v2" />
        <path d="M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20" />
      </>
    ),
    cards: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 10h18M7 15h4" />
      </>
    ),
    orders: (
      <>
        <path d="M4 4h2l2.2 11h9.9l2-8H7" />
        <circle cx="10" cy="19" r="1" />
        <circle cx="17" cy="19" r="1" />
      </>
    ),
    products: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="M3 8v8l9 5 9-5V8M12 13v8" />
      </>
    ),
    staff: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),
    reports: (
      <>
        <path d="M3 3v18h18" />
        <path d="M7 14v3M12 9v8M17 5v12" />
      </>
    ),
    audit: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    benefits: (
      <>
        <path d="M20 12v9H4v-9M2 7h20v5H2z" />
        <path d="M12 7v14M12 7H7.5a2.5 2.5 0 1 1 2.5-2.5V7Zm0 0h4.5A2.5 2.5 0 1 0 14 4.5V7Z" />
      </>
    ),
  };

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[type] ?? paths.products}
    </svg>
  );
}

const statistics = [
  {
    title: "Tổng thành viên",
    value: "--",
    description: "Số lượng thành viên trong hệ thống",
    icon: "members",
  },
  {
    title: "Thẻ thành viên",
    value: "--",
    description: "Tổng số thẻ đã được tạo",
    icon: "cards",
  },
  {
    title: "Đơn giao hàng",
    value: "--",
    description: "Tổng số đơn giao hàng",
    icon: "orders",
  },
  {
    title: "Sản phẩm",
    value: "--",
    description: "Sản phẩm đang được quản lý",
    icon: "products",
  },
];

const modules = [
  {
    title: "Thành viên",
    description: "Tra cứu, quản lý hồ sơ và thông tin thành viên.",
    href: "/quan-tri/thanh-vien",
    icon: "members",
  },
  {
    title: "Thẻ thành viên",
    description: "Theo dõi thẻ, trạng thái và lịch sử kích hoạt.",
    href: "/quan-tri/the-thanh-vien",
    icon: "cards",
  },
  {
    title: "Mẫu thẻ thành viên",
    description: "Quản lý các mẫu thẻ và nội dung hiển thị.",
    href: "/quan-tri/mau-the-thanh-vien",
    icon: "cards",
  },
  {
    title: "Quyền lợi thẻ",
    description: "Thiết lập sản phẩm và số lượng quyền lợi theo thẻ.",
    href: "/quan-tri/quyen-loi-the",
    icon: "benefits",
  },
  {
    title: "Sản phẩm",
    description: "Quản lý danh mục, hình ảnh và thông tin sản phẩm.",
    href: "/quan-tri/san-pham",
    icon: "products",
  },
  {
    title: "Đơn giao hàng",
    description: "Theo dõi và quản lý các đơn hàng của thành viên.",
    href: "/quan-tri/don-giao-hang",
    icon: "orders",
  },
  {
    title: "Nhân viên",
    description: "Quản lý tài khoản và thông tin nhân viên.",
    href: "/quan-tri/nhan-vien",
    icon: "staff",
  },
  {
    title: "Báo cáo",
    description: "Theo dõi số liệu và tình hình hoạt động hệ thống.",
    href: "/quan-tri/bao-cao",
    icon: "reports",
  },
  {
    title: "Nhật ký hệ thống",
    description: "Theo dõi lịch sử thao tác và hoạt động quản trị.",
    href: "/quan-tri/nhat-ky-he-thong",
    icon: "audit",
  },
];

export default function AdminDashboardPage() {
  return (
    <div>
      <AdminPageHeader
        title="Tổng quan hệ thống"
        description="Theo dõi và quản lý hoạt động của hệ thống Ưu Đãi Mẹ Bé."
        breadcrumb="Tổng quan"
      />

      <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#C52E69] to-[#E66A98] p-6 text-white shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-[0.15em] text-white/75">
          TRUNG TÂM QUẢN TRỊ
        </p>

        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
          Chào mừng đến với hệ thống quản trị
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">
          Quản lý tập trung dữ liệu thành viên, thẻ thành viên, quyền lợi, sản
          phẩm, đơn giao hàng và hoạt động vận hành trên cùng một hệ thống.
        </p>
      </section>

      <section className="mb-9">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#172B4D]">Chỉ số tổng quan</h2>

          <p className="mt-1 text-sm text-slate-500">
            Các chỉ số sẽ được kết nối với dữ liệu thực tế trong các bước tiếp
            theo.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item) => (
            <AdminStatCard
              key={item.title}
              title={item.title}
              value={item.value}
              description={item.description}
              icon={<DashboardIcon type={item.icon} />}
            />
          ))}
        </div>
      </section>

      <section className="mb-9">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#172B4D]">
            Các phân hệ quản lý
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Truy cập nhanh vào các chức năng quản trị hệ thống.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {modules.map((module) => (
            <AdminModuleCard
              key={module.href}
              title={module.title}
              description={module.description}
              href={module.href}
              icon={<DashboardIcon type={module.icon} />}
            />
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-bold text-[#172B4D]">
          Thông tin hệ thống
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-slate-400">Tên hệ thống</p>
            <p className="mt-1.5 text-sm font-semibold text-[#172B4D]">
              Ưu Đãi Mẹ Bé
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Khu vực truy cập</p>
            <p className="mt-1.5 text-sm font-semibold text-[#172B4D]">
              Quản trị hệ thống
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Trạng thái</p>
            <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-emerald-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Đang hoạt động
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
