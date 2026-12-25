"use client";

import type { DeliveryOrderFilters as Filters } from "./delivery-order-types";

type Props = {
  filters: Filters;
  onChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  onSearch: () => void;
  onReset: () => void;
  loading?: boolean;
};

const STATUS_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "cho_xu_ly", label: "Chờ xử lý" },
  { value: "da_xac_nhan", label: "Đã xác nhận" },
  { value: "dang_giao", label: "Đang giao" },
  { value: "giao_thanh_cong", label: "Giao thành công" },
  { value: "da_huy", label: "Đã hủy" },
  { value: "tu_choi", label: "Từ chối" },
];

export default function DeliveryOrderFilters({
  filters,
  onChange,
  onSearch,
  onReset,
  loading = false,
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Tìm kiếm đơn hàng
          </label>
          <input
            value={filters.search}
            onChange={(event) => onChange("search", event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onSearch();
            }}
            placeholder="Mã đơn, tên người nhận, SĐT, mã vận đơn..."
            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>

        <div className="lg:col-span-2">
          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Trạng thái
          </label>
          <select
            value={filters.trangThai}
            onChange={(event) =>
              onChange("trangThai", event.target.value as Filters["trangThai"])
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          >
            {STATUS_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Từ ngày tạo
          </label>
          <input
            type="date"
            value={filters.tuNgay}
            onChange={(event) => onChange("tuNgay", event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>

        <div className="lg:col-span-2">
          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Đến ngày tạo
          </label>
          <input
            type="date"
            value={filters.denNgay}
            min={filters.tuNgay || undefined}
            onChange={(event) => onChange("denNgay", event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>

        <div className="flex items-end gap-2 lg:col-span-2">
          <button
            type="button"
            onClick={onSearch}
            disabled={loading}
            className="h-11 flex-1 rounded-xl bg-[#D7407A] px-4 text-sm font-semibold text-white transition hover:bg-[#BD3268] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Đang tải..." : "Tìm kiếm"}
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={loading}
            className="h-11 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Xóa
          </button>
        </div>
      </div>
    </div>
  );
}
