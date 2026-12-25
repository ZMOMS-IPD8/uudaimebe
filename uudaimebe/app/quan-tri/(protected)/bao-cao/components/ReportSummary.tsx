import type { AdminReportSummary } from "./report-types";
import { formatNumber } from "./report-utils";

type Props = {
  data: AdminReportSummary;
};

const cards = [
  {
    key: "tong_thanh_vien",
    title: "Tổng thành viên",
    description: "Tất cả thành viên đã đăng ký",
    icon: "users",
    color: "bg-blue-50 text-blue-600",
  },
  {
    key: "thanh_vien_moi",
    title: "Thành viên mới",
    description: "Đăng ký trong kỳ báo cáo",
    icon: "user-plus",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    key: "tong_the",
    title: "Thẻ thành viên mới",
    description: "Thẻ được tạo trong kỳ",
    icon: "cards",
    color: "bg-violet-50 text-violet-600",
  },
  {
    key: "the_da_kich_hoat",
    title: "Thẻ đã kích hoạt",
    description: "Kích hoạt trong kỳ báo cáo",
    icon: "check",
    color: "bg-pink-50 text-pink-600",
  },
  {
    key: "tong_don",
    title: "Tổng đơn giao hàng",
    description: "Đơn được tạo trong kỳ",
    icon: "package",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    key: "don_thanh_cong",
    title: "Giao hàng thành công",
    description: "Đơn tạo trong kỳ đã giao thành công",
    icon: "truck",
    color: "bg-teal-50 text-teal-600",
  },
  {
    key: "don_da_huy",
    title: "Đơn đã hủy",
    description: "Đơn tạo trong kỳ đã bị hủy",
    icon: "cancel",
    color: "bg-rose-50 text-rose-600",
  },
] as const;

function SummaryIcon({ type }: { type: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (type) {
    case "users":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "user-plus":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M19 8v6m-3-3h6" />
        </svg>
      );
    case "cards":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18m-14 5h4" />
        </svg>
      );
    case "check":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </svg>
      );
    case "package":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="M3 8v9l9 5 9-5V8M12 13v9" />
        </svg>
      );
    case "truck":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M3 6h12v12H3zM15 10h4l3 3v5h-7" />
          <circle cx="7.5" cy="18" r="1.5" />
          <circle cx="18.5" cy="18" r="1.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m9 9 6 6m0-6-6 6" />
        </svg>
      );
  }
}

export default function ReportSummary({ data }: Props) {
  return (
    <section>
      <div className="mb-4">
        <h2 className="text-base font-bold text-[#172B4D]">Chỉ số tổng quan</h2>
        <p className="mt-1 text-xs text-slate-500">
          Tổng hợp tình hình thành viên, thẻ và đơn giao hàng.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.key}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-600">
                  {card.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {card.description}
                </p>
              </div>

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.color}`}
              >
                <div className="h-5 w-5">
                  <SummaryIcon type={card.icon} />
                </div>
              </div>
            </div>

            <p className="mt-5 text-2xl font-bold tracking-tight text-[#172B4D]">
              {formatNumber(data[card.key])}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
