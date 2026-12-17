import Link from "next/link";
import { getCurrentStaff } from "@/server/nhan-vien";

const shortcuts = [
  {
    title: "Thành viên",
    description: "Tra cứu và hỗ trợ thông tin thành viên Cộng Đồng Bầu.",
    href: "/nhan-vien/thanh-vien",
    icon: "♙",
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "Đơn giao hàng",
    description: "Theo dõi và xử lý các đơn cần giao.",
    href: "/nhan-vien/don-giao-hang",
    icon: "▤",
    color: "bg-pink-50 text-pink-700",
  },
  {
    title: "Giao hàng",
    description: "Quản lý tiến trình vận chuyển.",
    href: "/nhan-vien/giao-hang",
    icon: "⇢",
    color: "bg-amber-50 text-amber-700",
  },
  {
    title: "Giao dịch",
    description: "Theo dõi thông tin giao dịch.",
    href: "/nhan-vien/giao-dich",
    icon: "₫",
    color: "bg-emerald-50 text-emerald-700",
  },
];

export default async function StaffDashboardPage() {
  const staff = await getCurrentStaff();

  const hour = new Date().getHours();
  const greeting =
    hour < 11
      ? "Chào buổi sáng"
      : hour < 18
        ? "Chào buổi chiều"
        : "Chào buổi tối";

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-[#102b55] p-6 text-white shadow-lg shadow-blue-950/10 sm:p-9">
        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -right-5 -top-20 h-60 w-60 rounded-full border border-white/10" />
        <div className="absolute -bottom-24 right-24 h-64 w-64 rounded-full bg-[#ec068d]/20 blur-3xl" />

        <div className="relative max-w-2xl">
          <p className="text-sm font-medium text-blue-200">CỘNG ĐỒNG BẦU</p>

          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
            {greeting}, {staff?.ho_ten}!
          </h1>

          <p className="mt-3 text-sm leading-6 text-blue-100/80">
            Chào mừng bạn đến với hệ thống quản lý Cộng Đồng Bầu. Chúc bạn có
            một ngày làm việc hiệu quả và nhiều trải nghiệm tích cực cùng mẹ và
            bé.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-blue-100">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Tài khoản đang hoạt động
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#102b55]">
            Không gian làm việc
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Chọn chức năng bạn muốn thực hiện.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {shortcuts.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-pink-200 hover:shadow-xl hover:shadow-slate-900/5"
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${item.color}`}
              >
                {item.icon}
              </div>

              <h3 className="mt-5 font-bold text-[#102b55] group-hover:text-[#ec068d]">
                {item.title}
              </h3>

              <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                {item.description}
              </p>

              <div className="mt-5 flex items-center justify-between text-xs font-bold text-[#102b55]">
                <span>Truy cập chức năng</span>
                <span className="text-lg transition group-hover:translate-x-1 group-hover:text-[#ec068d]">
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-bold text-[#102b55]">Thông tin tài khoản</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-400">Họ và tên</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {staff?.ho_ten}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Số điện thoại</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {staff?.so_dien_thoai || "Chưa cập nhật"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Vai trò</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              Nhân viên Cộng Đồng Bầu
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
