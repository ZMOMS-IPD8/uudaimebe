import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";

import { getOrderManagerDashboard } from "@/server/quan-ly-don-hang";

const numberFormatter = new Intl.NumberFormat("vi-VN");

const cards = [
  {
    key: "cho_xu_ly",
    label: "Chờ xử lý",
    color: "text-amber-600",
    background: "bg-amber-50",
    description: "Đơn cần kiểm tra và xác nhận",
  },
  {
    key: "da_xac_nhan",
    label: "Đã xác nhận",
    color: "text-blue-600",
    background: "bg-blue-50",
    description: "Đơn đã được duyệt",
  },
  {
    key: "dang_giao",
    label: "Đang giao",
    color: "text-violet-600",
    background: "bg-violet-50",
    description: "Đơn đang trong quá trình vận chuyển",
  },
  {
    key: "giao_thanh_cong",
    label: "Giao thành công",
    color: "text-emerald-600",
    background: "bg-emerald-50",
    description: "Đơn đã hoàn tất",
  },
  {
    key: "da_huy",
    label: "Đơn đã hủy",
    color: "text-slate-600",
    background: "bg-slate-100",
    description: "Đơn giao không thành công",
  },
  {
    key: "tu_choi",
    label: "Đã từ chối",
    color: "text-red-600",
    background: "bg-red-50",
    description: "Đơn bị từ chối xử lý",
  },
] as const;

type DashboardCounts = Awaited<ReturnType<typeof getOrderManagerDashboard>>;

type DashboardStatus = (typeof cards)[number]["key"];

function formatNumber(value: number) {
  return numberFormatter.format(value);
}

async function OrderManagerDashboardContent() {
  await connection();

  const counts: DashboardCounts = await getOrderManagerDashboard();

  const totalOrders = cards.reduce(
    (total, card) => total + counts[card.key],
    0,
  );

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-slate-500">Tổng quan</p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Quản lý đơn giao hàng
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Theo dõi, xác nhận và cập nhật tình trạng giao hàng.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Tổng số đơn hàng
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {formatNumber(totalOrders)}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Tổng hợp tất cả trạng thái đơn hàng
            </p>
          </div>

          <Link
            href="/quan-ly-don-hang/don-hang"
            className="inline-flex h-10 items-center rounded-xl bg-[#d7407a] px-5 text-sm font-semibold text-white transition hover:bg-[#c33169]"
          >
            Xem danh sách đơn hàng
          </Link>
        </div>
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Thống kê theo trạng thái
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Số lượng đơn hàng hiện tại theo từng trạng thái xử lý.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.key}
              href={`/quan-ly-don-hang/don-hang?status=${card.key satisfies DashboardStatus}`}
              className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#d7407a]/40 hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-700">
                  {card.label}
                </p>

                <span
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${card.background} ${card.color}`}
                >
                  Đơn hàng
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold text-slate-900">
                {formatNumber(counts[card.key])}
              </p>

              <p className="mt-2 text-xs text-slate-400">{card.description}</p>

              <p className="mt-4 text-xs font-semibold text-[#d7407a] opacity-0 transition group-hover:opacity-100">
                Xem danh sách →
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">Quản lý đơn hàng</h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Truy cập danh sách để kiểm tra thông tin người nhận, xem minh chứng
          kích hoạt thẻ thành viên, duyệt hoặc từ chối đơn hàng, nhập mã vận
          đơn, chỉnh sửa thông tin vận chuyển và cập nhật kết quả giao hàng.
        </p>

        <Link
          href="/quan-ly-don-hang/don-hang"
          className="mt-5 inline-flex h-10 items-center rounded-xl bg-[#d7407a] px-5 text-sm font-semibold text-white transition hover:bg-[#c33169]"
        >
          Quản lý danh sách đơn hàng
        </Link>
      </section>
    </div>
  );
}

function DashboardLoading() {
  return (
    <div className="space-y-7">
      <div className="space-y-3">
        <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-200" />
      </div>

      <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.key}
            className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    </div>
  );
}

export default function OrderManagerDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <OrderManagerDashboardContent />
    </Suspense>
  );
}
