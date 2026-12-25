type Props = {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
};

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export default function AdminPagination({
  page,
  totalPages,
  total,
  limit,
  itemLabel,
  onPageChange,
  onLimitChange,
}: Props) {
  if (total === 0) return null;

  const safeTotalPages = Math.max(totalPages, 1);
  const safePage = Math.min(Math.max(page, 1), safeTotalPages);

  const start = (safePage - 1) * limit + 1;
  const end = Math.min(safePage * limit, total);

  const startPage = Math.max(1, Math.min(safePage - 2, safeTotalPages - 4));

  const pages = Array.from(
    { length: Math.min(safeTotalPages, 5) },
    (_, index) => startPage + index,
  );

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-xs text-slate-500">
          Hiển thị <span className="font-semibold text-slate-700">{start}</span>
          {" – "}
          <span className="font-semibold text-slate-700">{end}</span>
          {" trong tổng "}
          <span className="font-semibold text-slate-700">{total}</span>{" "}
          {itemLabel}
        </p>

        <div className="flex items-center gap-2">
          <label
            htmlFor="admin-pagination-limit"
            className="whitespace-nowrap text-xs text-slate-500"
          >
            Hiển thị
          </label>

          <select
            id="admin-pagination-limit"
            value={limit}
            onChange={(event) => {
              onLimitChange(Number(event.target.value));
            }}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} / trang
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Trước
        </button>

        {pages.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === safePage ? "page" : undefined}
            className={`h-9 min-w-9 rounded-lg px-3 text-xs font-semibold transition ${
              item === safePage
                ? "bg-[#D7407A] text-white"
                : "border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {item}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= safeTotalPages}
          className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Sau
        </button>
      </div>
    </div>
  );
}
