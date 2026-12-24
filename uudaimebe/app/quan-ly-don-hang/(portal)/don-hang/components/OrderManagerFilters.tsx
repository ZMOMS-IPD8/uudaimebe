"use client";

import {
  ORDER_MANAGER_SORT_FIELDS,
  ORDER_MANAGER_STATUSES,
  type OrderManagerFilters as FilterValues,
} from "./types";

type Props = {
  filters: FilterValues;
  loading: boolean;
  onChange: (filters: FilterValues) => void;
  onSearch: () => void;
  onReset: () => void;
};

const carriers = [
  "Viettel Post",
  "Giao Hàng Nhanh (GHN)",
  "Giao Hàng Tiết Kiệm (GHTK)",
  "J&T Express",
  "VNPost",
  "Shopee Express",
  "Ahamove",
  "Khác",
];

export default function OrderManagerFilters({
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

  function handleFromDateChange(value: string) {
    onChange({
      ...filters,
      fromDate: value,
      toDate:
        value && filters.toDate && value > filters.toDate ? "" : filters.toDate,
    });
  }

  function handleToDateChange(value: string) {
    onChange({
      ...filters,
      toDate: value,
      fromDate:
        value && filters.fromDate && value < filters.fromDate
          ? ""
          : filters.fromDate,
    });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && !loading) {
      onSearch();
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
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
          className="text-xs font-medium text-slate-500 transition hover:text-[#c33169] disabled:opacity-50"
        >
          Xóa bộ lọc
        </button>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor="order-manager-keyword"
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
              id="order-manager-keyword"
              type="search"
              value={filters.search}
              onChange={(event) => updateField("search", event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Mã đơn, tên người nhận, số điện thoại hoặc mã vận đơn..."
              autoComplete="off"
              disabled={loading}
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#d7407a] focus:ring-2 focus:ring-pink-100 disabled:bg-slate-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label
              htmlFor="order-manager-status"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Trạng thái đơn hàng
            </label>

            <select
              id="order-manager-status"
              value={filters.status}
              onChange={(event) => updateField("status", event.target.value)}
              disabled={loading}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#d7407a] focus:ring-2 focus:ring-pink-100 disabled:bg-slate-50"
            >
              <option value="">Tất cả trạng thái</option>

              {ORDER_MANAGER_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="order-manager-carrier"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Đơn vị vận chuyển
            </label>

            <select
              id="order-manager-carrier"
              value={filters.carrier}
              onChange={(event) => updateField("carrier", event.target.value)}
              disabled={loading}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#d7407a] focus:ring-2 focus:ring-pink-100 disabled:bg-slate-50"
            >
              <option value="">Tất cả đơn vị</option>

              {carriers.map((carrier) => (
                <option key={carrier} value={carrier}>
                  {carrier}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="order-manager-from-date"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Từ ngày tạo đơn
            </label>

            <input
              id="order-manager-from-date"
              type="date"
              value={filters.fromDate}
              max={filters.toDate || undefined}
              onChange={(event) => handleFromDateChange(event.target.value)}
              disabled={loading}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#d7407a] focus:ring-2 focus:ring-pink-100 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="order-manager-to-date"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Đến ngày tạo đơn
            </label>

            <input
              id="order-manager-to-date"
              type="date"
              min={filters.fromDate || undefined}
              value={filters.toDate}
              onChange={(event) => handleToDateChange(event.target.value)}
              disabled={loading}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#d7407a] focus:ring-2 focus:ring-pink-100 disabled:bg-slate-50"
            />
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
                htmlFor="order-manager-sort-field"
                className="mb-1.5 block text-xs font-medium text-slate-600"
              >
                Sắp xếp theo
              </label>

              <select
                id="order-manager-sort-field"
                value={filters.sortBy}
                onChange={(event) => updateField("sortBy", event.target.value)}
                disabled={loading}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#d7407a] focus:ring-2 focus:ring-pink-100 disabled:bg-slate-50"
              >
                {ORDER_MANAGER_SORT_FIELDS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="order-manager-sort-direction"
                className="mb-1.5 block text-xs font-medium text-slate-600"
              >
                Chiều sắp xếp
              </label>

              <select
                id="order-manager-sort-direction"
                value={filters.sortOrder}
                onChange={(event) =>
                  updateField("sortOrder", event.target.value as "asc" | "desc")
                }
                disabled={loading}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#d7407a] focus:ring-2 focus:ring-pink-100 disabled:bg-slate-50"
              >
                <option value="desc">Giảm dần (Mới nhất / Z → A)</option>
                <option value="asc">Tăng dần (Cũ nhất / A → Z)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onReset}
            disabled={loading}
            className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Đặt lại
          </button>

          <button
            type="button"
            onClick={onSearch}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#d7407a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c33169] disabled:cursor-not-allowed disabled:opacity-50"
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
    </section>
  );
}
