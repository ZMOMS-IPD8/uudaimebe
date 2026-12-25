"use client";

type Props = {
  fromDate: string;
  toDate: string;
  loading: boolean;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onApply: () => void;
};

export default function ReportFilters({
  fromDate,
  toDate,
  loading,
  onFromDateChange,
  onToDateChange,
  onApply,
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#172B4D]">
            Khoảng thời gian báo cáo
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Lựa chọn thời gian để xem và tổng hợp số liệu.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div>
            <label
              htmlFor="report-from-date"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Từ ngày
            </label>
            <input
              id="report-from-date"
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(event) => onFromDateChange(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-700 outline-none transition focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100 sm:w-40"
            />
          </div>

          <div>
            <label
              htmlFor="report-to-date"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Đến ngày
            </label>
            <input
              id="report-to-date"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) => onToDateChange(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-700 outline-none transition focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100 sm:w-40"
            />
          </div>

          <button
            type="button"
            onClick={onApply}
            disabled={loading || !fromDate || !toDate || fromDate > toDate}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-5 text-sm font-semibold text-white transition hover:bg-[#bd3268] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Đang tải
              </>
            ) : (
              <>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 6h18M6 12h12m-9 6h6" />
                </svg>
                Áp dụng
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
