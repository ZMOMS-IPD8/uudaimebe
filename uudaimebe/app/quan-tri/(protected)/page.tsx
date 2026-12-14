const dashboardItems = [
  {
    title: "Hội viên",
    description: "Quản lý thông tin hội viên",
    icon: "👥",
  },
  {
    title: "Vé hội viên",
    description: "Quản lý vé và quyền lợi",
    icon: "🎫",
  },
  {
    title: "Đơn hàng",
    description: "Theo dõi đơn mua gói",
    icon: "📦",
  },
  {
    title: "Giao dịch nạp điểm",
    description: "Quản lý lịch sử giao dịch",
    icon: "💳",
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen">
      {/* Page heading */}
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#D7407A]">
          QUẢN TRỊ HỆ THỐNG
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#172B4D]">
          Tổng quan hệ thống
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Theo dõi và quản lý hoạt động của hệ thống Ưu Đãi Mẹ Bé.
        </p>
      </div>

      {/* Welcome section */}
      <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#D7407A] to-[#E66A98] p-7 text-white shadow-sm">
        <p className="text-sm font-medium text-white/80">TRUNG TÂM QUẢN TRỊ</p>

        <h2 className="mt-2 text-2xl font-bold">
          Chào mừng đến với Ưu Đãi Mẹ Bé
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/90">
          Quản lý hội viên, gói hội viên, đơn hàng và các hoạt động vận hành
          trên cùng một hệ thống.
        </p>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#172B4D]">
            Tổng quan dữ liệu
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Các chỉ số sẽ được cập nhật khi kết nối dữ liệu hệ thống.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {dashboardItems.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCE7EF] text-2xl">
                  {item.icon}
                </div>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500">
                  Chưa có dữ liệu
                </span>
              </div>

              <h3 className="mt-5 text-base font-semibold text-[#172B4D]">
                {item.title}
              </h3>

              <p className="mt-1 text-sm text-gray-500">{item.description}</p>

              <p className="mt-4 text-2xl font-bold text-[#172B4D]">--</p>
            </div>
          ))}
        </div>
      </section>

      {/* System information */}
      <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-[#172B4D]">
          Thông tin hệ thống
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Tên hệ thống</p>
            <p className="mt-1 font-medium text-[#172B4D]">Ưu Đãi Mẹ Bé</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Khu vực truy cập</p>
            <p className="mt-1 font-medium text-[#172B4D]">Quản trị viên</p>
          </div>
        </div>
      </section>
    </div>
  );
}
