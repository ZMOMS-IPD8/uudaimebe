type Props = {
  title: string;
  description: string;
  icon: string;
};

export default function StaffModulePage({ title, description, icon }: Props) {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400">
            Cộng Đồng Bầu / Nhân viên
          </p>

          <h1 className="mt-2 text-2xl font-bold text-[#102b55]">{title}</h1>

          <p className="mt-2 text-sm text-slate-500">{description}</p>
        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-2xl text-[#ec068d]">
          {icon}
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        {["Tổng số", "Đang xử lý", "Hoàn thành"].map((label) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{label}</p>

            <p className="mt-3 text-2xl font-bold text-slate-300">—</p>

            <p className="mt-1 text-xs text-slate-400">Chưa kết nối dữ liệu</p>
          </div>
        ))}
      </div>

      {/* Data section */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-[#102b55]">
              Danh sách {title.toLowerCase()}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Dữ liệu thuộc chương trình Ưu Đãi Mẹ Bé.
            </p>
          </div>

          <div className="flex h-10 min-w-52 items-center rounded-xl border border-slate-200 px-3 text-sm text-slate-400">
            Tìm kiếm...
          </div>
        </div>

        <div className="flex min-h-[320px] flex-col items-center justify-center px-5 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-3xl">
            {icon}
          </div>

          <h3 className="mt-5 font-bold text-slate-700">
            Chưa có dữ liệu hiển thị
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
            Giao diện đã sẵn sàng. Chức năng quản lý và dữ liệu sẽ được triển
            khai ở bước tiếp theo.
          </p>
        </div>
      </section>
    </div>
  );
}
