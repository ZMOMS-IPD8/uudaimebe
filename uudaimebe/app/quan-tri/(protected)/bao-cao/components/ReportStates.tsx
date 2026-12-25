type Props = {
  message?: string;
  onRetry?: () => void;
};

export function ReportLoading() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[1, 2, 3, 4, 5, 6, 7].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div className="h-4 w-28 rounded bg-slate-100" />
          <div className="mt-3 h-3 w-40 rounded bg-slate-100" />
          <div className="mt-6 h-8 w-20 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function ReportError({ message, onRetry }: Props) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-rose-700">
            Không thể tải dữ liệu báo cáo
          </h3>
          <p className="mt-1 text-sm text-rose-600">
            {message || "Đã xảy ra lỗi. Vui lòng thử lại."}
          </p>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="shrink-0 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            Thử lại
          </button>
        )}
      </div>
    </div>
  );
}
