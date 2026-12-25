import type { AdminMemberGrowth } from "./report-types";
import { formatMonth, formatNumber } from "./report-utils";

type Props = {
  data: AdminMemberGrowth[];
};

export default function MemberGrowthChart({ data }: Props) {
  const maxValue = Math.max(...data.map((item) => item.so_luong), 1);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6">
        <h2 className="text-base font-bold text-[#172B4D]">
          Tăng trưởng thành viên
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Số lượng thành viên đăng ký mới theo từng tháng trong kỳ.
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex min-h-52 items-center justify-center text-sm text-slate-400">
          Chưa có dữ liệu tăng trưởng trong khoảng thời gian này.
        </div>
      ) : (
        <div className="space-y-5">
          {data.map((item) => {
            const width = Math.max((item.so_luong / maxValue) * 100, 1);

            return (
              <div key={item.thang}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-600">
                    {formatMonth(item.thang)}
                  </span>
                  <span className="text-sm font-bold tabular-nums text-[#172B4D]">
                    {formatNumber(item.so_luong)}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#D7407A] transition-all duration-500"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4">
        <span className="h-2.5 w-2.5 rounded-full bg-[#D7407A]" />
        <span className="text-xs text-slate-500">Thành viên đăng ký mới</span>
      </div>
    </section>
  );
}
