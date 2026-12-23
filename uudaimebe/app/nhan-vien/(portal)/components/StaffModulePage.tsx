type Props = {
  title: string;
  description: string;
  icon: string;
};

export default function StaffModulePage({ title, description, icon }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-text-muted">
            Cộng Đồng Bầu / Nhân viên
          </p>

          <h1 className="mt-2 text-2xl font-bold text-text-primary">{title}</h1>

          <p className="mt-2 text-sm text-text-secondary">{description}</p>
        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-2xl text-primary">
          {icon}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {["Tổng số", "Đang xử lý", "Hoàn thành"].map((label) => (
          <div
            key={label}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <p className="text-sm text-text-secondary">{label}</p>

            <p className="mt-3 text-2xl font-bold text-text-muted">—</p>

            <p className="mt-1 text-xs text-text-muted">Chưa kết nối dữ liệu</p>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
          <div>
            <h2 className="font-bold text-text-primary">
              Danh sách {title.toLowerCase()}
            </h2>

            <p className="mt-1 text-xs text-text-muted">
              Dữ liệu thuộc chương trình Ưu Đãi Mẹ Bé.
            </p>
          </div>

          <div className="flex h-10 min-w-52 items-center rounded-xl border border-border px-3 text-sm text-text-muted">
            Tìm kiếm...
          </div>
        </div>

        <div className="flex min-h-[320px] flex-col items-center justify-center px-5 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-background-secondary text-3xl text-primary">
            {icon}
          </div>

          <h3 className="mt-5 font-bold text-text-primary">
            Chưa có dữ liệu hiển thị
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-text-secondary">
            Chức năng quản lý và dữ liệu sẽ được triển khai ở bước tiếp theo.
          </p>
        </div>
      </section>
    </div>
  );
}
