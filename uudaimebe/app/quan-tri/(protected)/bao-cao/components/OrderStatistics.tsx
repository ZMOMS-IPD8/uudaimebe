import type { AdminOrderStatistics } from "./report-types";
import {
  formatNumber,
  getOrderStatusColor,
  getOrderStatusLabel,
  getOrderTotal,
} from "./report-utils";

type Props = {
  data: AdminOrderStatistics[];
};

export default function OrderStatistics({ data }: Props) {
  const total = getOrderTotal(data);

  const sortedData = [...data].sort((a, b) => b.so_luong - a.so_luong);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#172B4D]">
            Thống kê đơn hàng
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Phân bổ đơn hàng theo trạng thái hiện tại.
          </p>
        </div>

        <div className="shrink-0 rounded-xl bg-slate-50 px-3 py-2 text-right">
          <p className="text-[11px] text-slate-500">Tổng đơn</p>
          <p className="text-lg font-bold text-[#172B4D]">
            {formatNumber(total)}
          </p>
        </div>
      </div>

      {sortedData.length === 0 ? (
        <div className="flex min-h-52 items-center justify-center text-sm text-slate-400">
          Chưa có dữ liệu đơn hàng trong khoảng thời gian này.
        </div>
      ) : (
        <>
          <div className="mb-6 flex h-3 overflow-hidden rounded-full bg-slate-100">
            {sortedData.map((item) => (
              <div
                key={item.trang_thai}
                className={getOrderStatusColor(item.trang_thai)}
                style={{
                  width: `${total > 0 ? (item.so_luong / total) * 100 : 0}%`,
                }}
                title={`${getOrderStatusLabel(item.trang_thai)}: ${formatNumber(item.so_luong)}`}
              />
            ))}
          </div>

          <div className="space-y-4">
            {sortedData.map((item) => {
              const percentage = total > 0 ? (item.so_luong / total) * 100 : 0;

              return (
                <div key={item.trang_thai}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${getOrderStatusColor(item.trang_thai)}`}
                      />
                      <span className="truncate text-sm font-medium text-slate-600">
                        {getOrderStatusLabel(item.trang_thai)}
                      </span>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="text-sm font-bold text-[#172B4D]">
                        {formatNumber(item.so_luong)}
                      </span>
                      <span className="ml-2 text-xs text-slate-400">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${getOrderStatusColor(item.trang_thai)}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
