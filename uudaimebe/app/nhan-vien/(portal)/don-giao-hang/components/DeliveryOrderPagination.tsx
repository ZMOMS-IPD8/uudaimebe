import type { DeliveryOrderPagination as Pagination } from "./types";

type Props = {
  pagination: Pagination;
  loading: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export default function DeliveryOrderPagination({
  pagination,
  loading,
  onPageChange,
  onPageSizeChange,
}: Props) {
  const startIndex =
    pagination.tong === 0
      ? 0
      : (pagination.trang - 1) * pagination.moiTrang + 1;

  const endIndex = Math.min(
    pagination.trang * pagination.moiTrang,
    pagination.tong,
  );

  const totalPages = Math.max(1, pagination.tongTrang);

  return (
    <div className="flex flex-col gap-4 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <p className="text-xs text-slate-500">
          {pagination.tong > 0
            ? `Hiển thị ${startIndex}–${endIndex} trong ${pagination.tong.toLocaleString("vi-VN")} đơn hàng`
            : "Không có dữ liệu"}
        </p>

        <div className="flex items-center gap-2">
          <label
            htmlFor="delivery-page-size"
            className="whitespace-nowrap text-xs text-slate-500"
          >
            Hiển thị
          </label>

          <select
            id="delivery-page-size"
            value={pagination.moiTrang}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            disabled={loading}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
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
          onClick={() => onPageChange(pagination.trang - 1)}
          disabled={loading || pagination.trang <= 1}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Trước
        </button>

        <span className="min-w-24 text-center text-xs text-slate-600">
          Trang {pagination.trang} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(pagination.trang + 1)}
          disabled={loading || pagination.trang >= totalPages}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Tiếp
        </button>
      </div>
    </div>
  );
}
