import AdminStatCard from "../../components/common/AdminStatCard";
import AdminModuleCard from "../../components/common/AdminModuleCard";

import DashboardIcon from "./DashboardIcons";
import type {
  AdminOverviewStats,
  AdminRecentMember,
  AdminRecentOrder,
  DashboardIconType,
  DashboardModule,
} from "./dashboard-types";

import {
  formatDate,
  formatNumber,
  getMemberType,
  getOrderStatus,
} from "./dashboard-utils";

const modules: DashboardModule[] = [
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
    description: "Theo dõi thông tin và tình trạng đơn giao hàng.",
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

export function DashboardWelcome() {
  return (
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
  );
}

export function DashboardError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center"
    >
      <div>
        <p className="text-sm font-semibold text-rose-700">
          Không thể tải dữ liệu tổng quan
        </p>
        <p className="mt-1 text-sm text-rose-600">{message}</p>
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="shrink-0 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-rose-700 shadow-sm hover:bg-rose-100"
      >
        Thử lại
      </button>
    </div>
  );
}

export function DashboardStatistics({
  overview,
  loading,
}: {
  overview: AdminOverviewStats | null;
  loading: boolean;
}) {
  const statistics: {
    title: string;
    value: string;
    description: string;
    icon: DashboardIconType;
  }[] = [
    {
      title: "Tổng thành viên",
      value: formatNumber(overview?.tong_thanh_vien),
      description: `${formatNumber(overview?.tong_me_bau)} mẹ bầu · ${formatNumber(overview?.tong_me_bim)} mẹ bỉm`,
      icon: "members",
    },
    {
      title: "Thẻ thành viên",
      value: formatNumber(overview?.tong_the_thanh_vien),
      description: `${formatNumber(overview?.the_da_kich_hoat)} đã kích hoạt · ${formatNumber(overview?.the_chua_kich_hoat)} chưa kích hoạt`,
      icon: "cards",
    },
    {
      title: "Đơn giao hàng",
      value: formatNumber(overview?.tong_don_giao),
      description: `${formatNumber(overview?.don_cho_xu_ly)} chờ xử lý · ${formatNumber(overview?.don_dang_giao)} đang giao`,
      icon: "orders",
    },
    {
      title: "Sản phẩm",
      value: formatNumber(overview?.tong_san_pham),
      description: `${formatNumber(overview?.tong_nhan_vien)} nhân viên đang hoạt động`,
      icon: "products",
    },
  ];

  return (
    <section className="mb-9">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-[#172B4D]">Chỉ số tổng quan</h2>
        <p className="mt-1 text-sm text-slate-500">
          Số liệu được tổng hợp trực tiếp từ dữ liệu hệ thống.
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
            loading={loading}
          />
        ))}
      </div>

      {!loading && overview && (
        <div className="mt-4 rounded-xl border border-slate-100 bg-white px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#172B4D]">
                Tình hình đơn giao hàng
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Số đơn đã giao thành công
              </p>
            </div>

            <p className="text-xl font-bold text-emerald-600">
              {formatNumber(overview.don_giao_thanh_cong)}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function RecentMembers({
  members,
  loading,
}: {
  members: AdminRecentMember[];
  loading: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h3 className="font-semibold text-[#172B4D]">Thành viên mới</h3>
          <p className="mt-1 text-xs text-slate-400">
            5 thành viên đăng ký gần nhất
          </p>
        </div>

        <a
          href="/quan-tri/thanh-vien"
          className="text-xs font-semibold text-[#D7407A] hover:underline"
        >
          Xem tất cả
        </a>
      </div>

      {loading ? (
        <div className="space-y-4 p-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex animate-pulse gap-3">
              <div className="h-10 w-10 rounded-full bg-slate-100" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 w-2/5 rounded bg-slate-100" />
                <div className="h-3 w-3/5 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : members.length ? (
        <div className="divide-y divide-slate-100">
          {members.map((member) => (
            <div key={member.id} className="flex items-center gap-3 px-5 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCE7EF] text-sm font-bold text-[#D7407A]">
                {member.ho_ten?.trim().charAt(0).toUpperCase() || "M"}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#172B4D]">
                  {member.ho_ten || "Chưa cập nhật họ tên"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {member.so_dien_thoai || "Chưa có số điện thoại"}
                  {" · "}
                  {getMemberType(member.loai_thanh_vien)}
                </p>
              </div>

              <p className="shrink-0 text-right text-xs text-slate-400">
                {formatDate(member.ngay_tao)}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="px-5 py-10 text-center text-sm text-slate-400">
          Chưa có dữ liệu thành viên.
        </div>
      )}
    </div>
  );
}

function RecentOrders({
  orders,
  loading,
}: {
  orders: AdminRecentOrder[];
  loading: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h3 className="font-semibold text-[#172B4D]">Đơn giao hàng mới</h3>
          <p className="mt-1 text-xs text-slate-400">
            5 đơn giao hàng được tạo gần nhất
          </p>
        </div>

        <a
          href="/quan-tri/don-giao-hang"
          className="text-xs font-semibold text-[#D7407A] hover:underline"
        >
          Xem tất cả
        </a>
      </div>

      {loading ? (
        <div className="space-y-4 p-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="animate-pulse space-y-2">
              <div className="h-3 w-2/5 rounded bg-slate-100" />
              <div className="h-3 w-3/5 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : orders.length ? (
        <div className="divide-y divide-slate-100">
          {orders.map((order) => {
            const status = getOrderStatus(order.trang_thai);

            return (
              <div key={order.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#172B4D]">
                    {order.ma_don_giao}
                  </p>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${status.className}`}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm text-slate-600">
                      {order.ten_nguoi_nhan || "Chưa có tên người nhận"}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {order.so_dien_thoai_nhan || "Chưa có số điện thoại"}
                    </p>
                  </div>

                  <p className="text-xs text-slate-400">
                    {formatDate(order.ngay_tao)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="px-5 py-10 text-center text-sm text-slate-400">
          Chưa có dữ liệu đơn giao hàng.
        </div>
      )}
    </div>
  );
}

export function DashboardRecentActivity({
  members,
  orders,
  loading,
}: {
  members: AdminRecentMember[];
  orders: AdminRecentOrder[];
  loading: boolean;
}) {
  return (
    <section className="mb-9">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-[#172B4D]">Hoạt động gần đây</h2>
        <p className="mt-1 text-sm text-slate-500">
          Theo dõi thành viên mới và các đơn giao hàng vừa được tạo.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <RecentMembers members={members} loading={loading} />
        <RecentOrders orders={orders} loading={loading} />
      </div>
    </section>
  );
}

export function DashboardModules() {
  return (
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
  );
}

export function DashboardSystemInfo() {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-bold text-[#172B4D]">Thông tin hệ thống</h2>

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
  );
}
