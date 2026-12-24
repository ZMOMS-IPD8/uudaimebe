"use client";

import type { OrderManagerPagination as Pagination } from "./types";
import { PAGE_SIZE_OPTIONS } from "./types";

type Props = {
  pagination: Pagination;
  loading: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

export default function OrderManagerPagination({
  pagination,
  loading,
  onPageChange,
  onPageSizeChange,
}: Props) {
  const startIndex =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;

  const endIndex = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );

  const totalPages = Math.max(1, pagination.totalPages);

  return (
    <div className="flex flex-col gap-4 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <p className="text-xs text-slate-500">
          {pagination.total > 0
            ? `Hiển thị ${startIndex}–${endIndex} trong ${pagination.total.toLocaleString("vi-VN")} đơn hàng`
            : "Không có dữ liệu"}
        </p>

        <div className="flex items-center gap-2">
          <label
            htmlFor="order-manager-page-size"
            className="whitespace-nowrap text-xs text-slate-500"
          >
            Hiển thị
          </label>

          <select
            id="order-manager-page-size"
            value={pagination.limit}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            disabled={loading}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-[#d7407a] focus:ring-2 focus:ring-pink-100 disabled:opacity-50"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} đơn
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(pagination.page - 1)}
          disabled={loading || pagination.page <= 1}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Trước
        </button>

        <span className="min-w-24 text-center text-xs text-slate-600">
          Trang {pagination.page} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={
            loading || pagination.page >= totalPages || pagination.total === 0
          }
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Tiếp
        </button>
      </div>
    </div>
  );
}
