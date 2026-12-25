type Props = {
  search: string;
  type: string;
  status: string;
  loading: boolean;
  onSearchChange: (value: string) => void;
  onTypeChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSearch: () => void;
  onReset: () => void;
};

export default function MemberFilters({
  search,
  type,
  status,
  loading,
  onSearchChange,
  onTypeChange,
  onStatusChange,
  onSearch,
  onReset,
}: Props) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="font-semibold text-[#172B4D]">Bộ lọc thành viên</h2>
        <p className="mt-1 text-sm text-slate-500">
          Tìm kiếm theo tên, số điện thoại hoặc email.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">
            Từ khóa tìm kiếm
          </span>
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onSearch();
            }}
            placeholder="Tên, số điện thoại, email..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">
            Loại thành viên
          </span>
          <select
            value={type}
            onChange={(event) => onTypeChange(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#D7407A]"
          >
            <option value="">Tất cả</option>
            <option value="me_bau">Mẹ bầu</option>
            <option value="me_bim">Mẹ bỉm</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">
            Trạng thái
          </span>
          <select
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#D7407A]"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="true">Đang hoạt động</option>
            <option value="false">Đã khóa</option>
          </select>
        </label>

        <div className="flex items-end gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={onSearch}
            className="flex-1 rounded-xl bg-[#D7407A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#bd3268] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Đang tải..." : "Tìm kiếm"}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Đặt lại
          </button>
        </div>
      </div>
    </section>
  );
}
