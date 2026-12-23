"use client";

import {
  DELIVERY_SORT_FIELDS,
  DELIVERY_STATUSES,
  type DeliveryOrderFilters as FilterValues,
} from "./types";

type Props = {
  filters: FilterValues;
  loading: boolean;
  onChange: (filters: FilterValues) => void;
  onSearch: () => void;
  onReset: () => void;
};

export default function DeliveryOrderFilters({
  filters,
  loading,
  onChange,
  onSearch,
  onReset,
}: Props) {
  function updateField<K extends keyof FilterValues>(
    field: K,
    value: FilterValues[K],
  ) {
    onChange({
      ...filters,
      [field]: value,
    });
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            Bộ lọc tìm kiếm
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Tìm kiếm, lọc và sắp xếp danh sách đơn giao hàng.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={loading}
          className="text-xs font-medium text-slate-500 transition hover:text-blue-700 disabled:opacity-50"
        >
          Xóa bộ lọc
        </button>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor="order-keyword"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Từ khóa tìm kiếm
          </label>

          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              id="order-keyword"
              type="text"
              value={filters.tuKhoa}
              onChange={(event) => updateField("tuKhoa", event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !loading) {
                  onSearch();
                }
              }}
              placeholder="Nhập mã đơn, tên thành viên, số điện thoại hoặc mã vận đơn..."
              disabled={loading}
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label
              htmlFor="order-status"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Trạng thái đơn hàng
            </label>

            <select
              id="order-status"
              value={filters.trangThai}
              onChange={(event) => updateField("trangThai", event.target.value)}
              disabled={loading}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            >
              <option value="">Tất cả trạng thái</option>

              {DELIVERY_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="order-from-date"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Từ ngày tạo đơn
            </label>

            <input
              id="order-from-date"
              type="date"
              value={filters.tuNgay}
              max={filters.denNgay || undefined}
              onChange={(event) => updateField("tuNgay", event.target.value)}
              disabled={loading}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="order-to-date"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Đến ngày tạo đơn
            </label>

            <input
              id="order-to-date"
              type="date"
              min={filters.tuNgay || undefined}
              value={filters.denNgay}
              onChange={(event) => updateField("denNgay", event.target.value)}
              disabled={loading}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={onSearch}
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              Tìm kiếm
            </button>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <div className="mb-3">
            <h3 className="text-xs font-semibold text-slate-700">
              Sắp xếp kết quả
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Chọn trường thông tin và chiều sắp xếp danh sách.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="order-sort-field"
                className="mb-1.5 block text-xs font-medium text-slate-600"
              >
                Sắp xếp theo
              </label>

              <select
                id="order-sort-field"
                value={filters.sapXepTheo}
                onChange={(event) =>
                  updateField("sapXepTheo", event.target.value)
                }
                disabled={loading}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              >
                {DELIVERY_SORT_FIELDS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="order-sort-direction"
                className="mb-1.5 block text-xs font-medium text-slate-600"
              >
                Chiều sắp xếp
              </label>

              <select
                id="order-sort-direction"
                value={filters.thuTuSapXep}
                onChange={(event) =>
                  updateField(
                    "thuTuSapXep",
                    event.target.value as "asc" | "desc",
                  )
                }
                disabled={loading}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              >
                <option value="desc">Giảm dần (Mới nhất / Z → A)</option>
                <option value="asc">Tăng dần (Cũ nhất / A → Z)</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
