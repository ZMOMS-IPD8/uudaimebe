"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type StaffOverviewSummary = {
  tong_thanh_vien: number;
  tong_the_da_kich_hoat: number;
  tong_don_giao_hang: number;
  don_cho_xu_ly: number;
  don_da_xac_nhan: number;
  don_dang_giao: number;
  don_giao_thanh_cong: number;
  don_da_huy: number;
  don_tu_choi: number;
};

type StaffRecentMember = {
  id: string;
  ho_ten: string | null;
  so_dien_thoai: string | null;
  email: string | null;
  ngay_tao: string | Date;
  so_luong_the: number;
};

type StaffRecentDeliveryOrder = {
  id: string;
  ma_don_giao: string;
  thanh_vien_id: string;
  ho_ten_thanh_vien: string | null;
  so_dien_thoai_thanh_vien: string | null;
  trang_thai: string;
  ma_van_don: string | null;
  don_vi_van_chuyen: string | null;
  ngay_tao: string | Date;
};

type StaffOverview = {
  tong_quan: StaffOverviewSummary;
  thanh_vien_moi: StaffRecentMember[];
  don_gan_day: StaffRecentDeliveryOrder[];
};

type Props = {
  staffName: string;
};

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; dot: string }
> = {
  cho_xu_ly: {
    label: "Chờ xử lý",
    color: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  da_xac_nhan: {
    label: "Đã xác nhận",
    color: "bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },
  dang_giao: {
    label: "Đang giao",
    color: "bg-violet-50 text-violet-700",
    dot: "bg-violet-500",
  },
  giao_thanh_cong: {
    label: "Giao thành công",
    color: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  da_huy: {
    label: "Đã hủy",
    color: "bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
  tu_choi: {
    label: "Từ chối",
    color: "bg-slate-100 text-slate-600",
    dot: "bg-slate-500",
  },
};

const STATUS_ITEMS = [
  { key: "cho_xu_ly", label: "Chờ xử lý" },
  { key: "da_xac_nhan", label: "Đã xác nhận" },
  { key: "dang_giao", label: "Đang giao" },
  { key: "giao_thanh_cong", label: "Giao thành công" },
  { key: "da_huy", label: "Đã hủy" },
  { key: "tu_choi", label: "Từ chối" },
] as const;

const EMPTY_SUMMARY: StaffOverviewSummary = {
  tong_thanh_vien: 0,
  tong_the_da_kich_hoat: 0,
  tong_don_giao_hang: 0,
  don_cho_xu_ly: 0,
  don_da_xac_nhan: 0,
  don_dang_giao: 0,
  don_giao_thanh_cong: 0,
  don_da_huy: 0,
  don_tu_choi: 0,
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value || 0);
}

function formatDate(value: string | Date | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 11) return "Chào buổi sáng";
  if (hour < 18) return "Chào buổi chiều";

  return "Chào buổi tối";
}

function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] || {
    label: status || "Không xác định",
    color: "bg-slate-100 text-slate-600",
    dot: "bg-slate-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${config.color}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  color,
  href,
}: {
  title: string;
  value: number;
  description: string;
  icon: string;
  color: string;
  href?: string;
}) {
  const content = (
    <div className="flex h-full items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-text-secondary">{title}</p>

        <p className="mt-3 text-3xl font-bold tracking-tight text-text-primary">
          {formatNumber(value)}
        </p>

        <p className="mt-2 text-xs text-text-muted">{description}</p>
      </div>

      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${color}`}
      >
        {icon}
      </div>
    </div>
  );

  const className =
    "rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/30 hover:shadow-md";

  if (href) {
    return (
      <Link href={href} className={`block ${className}`}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}

function SectionHeader({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="font-bold text-text-primary">{title}</h2>
        <p className="mt-1 text-xs text-text-muted">{description}</p>
      </div>

      {href && (
        <Link
          href={href}
          className="text-xs font-semibold text-primary transition hover:underline"
        >
          {linkLabel || "Xem tất cả"}
          <span className="ml-1">→</span>
        </Link>
      )}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-background-secondary text-xl text-text-muted">
        —
      </div>

      <p className="mt-3 text-sm font-semibold text-text-secondary">
        {message}
      </p>
    </div>
  );
}

export default function StaffDashboard({ staffName }: Props) {
  const [overview, setOverview] = useState<StaffOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const abortRef = useRef<AbortController | null>(null);

  const loadOverview = useCallback(async () => {
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/nhan-vien/tong-quan", {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể tải dữ liệu tổng quan.");
      }

      setOverview(result.data as StaffOverview);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu.",
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOverview();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [loadOverview]);

  const summary = overview?.tong_quan || EMPTY_SUMMARY;

  const statusTotal =
    summary.don_cho_xu_ly +
    summary.don_da_xac_nhan +
    summary.don_dang_giao +
    summary.don_giao_thanh_cong +
    summary.don_da_huy +
    summary.don_tu_choi;

  const statusValues: Record<string, number> = {
    cho_xu_ly: summary.don_cho_xu_ly,
    da_xac_nhan: summary.don_da_xac_nhan,
    dang_giao: summary.don_dang_giao,
    giao_thanh_cong: summary.don_giao_thanh_cong,
    da_huy: summary.don_da_huy,
    tu_choi: summary.don_tu_choi,
  };

  const pendingOrders = summary.don_cho_xu_ly;
  const activeOrders = summary.don_da_xac_nhan + summary.don_dang_giao;

  return (
    <div className="space-y-7">
      <section className="relative isolate overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary-light/70 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 right-1/3 h-56 w-56 rounded-full bg-primary-soft blur-3xl"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-primary">
              KHÔNG GIAN LÀM VIỆC NHÂN VIÊN
            </p>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              {getGreeting()}, {staffName}!
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
              Đây là tình hình hoạt động của các thành viên bạn đang phụ trách
              và những đơn giao hàng cần theo dõi.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadOverview()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-text-secondary transition hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className={loading ? "animate-spin" : ""}>↻</span>
            {loading ? "Đang tải..." : "Làm mới dữ liệu"}
          </button>
        </div>
      </section>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => void loadOverview()}
            className="text-sm font-semibold text-red-700 hover:underline"
          >
            Thử lại
          </button>
        </div>
      )}

      <section>
        <div className="mb-4">
          <h2 className="font-bold text-text-primary">Tổng quan hoạt động</h2>
          <p className="mt-1 text-xs text-text-muted">
            Số liệu được tính theo danh sách thành viên bạn đang phụ trách.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Thành viên phụ trách"
            value={summary.tong_thanh_vien}
            description="Thành viên có thẻ đã kích hoạt"
            icon="♙"
            color="bg-primary-light text-primary"
            href="/nhan-vien/thanh-vien"
          />

          <StatCard
            title="Thẻ đã kích hoạt"
            value={summary.tong_the_da_kich_hoat}
            description="Tổng thẻ đang được kích hoạt"
            icon="▣"
            color="bg-violet-50 text-violet-600"
          />

          <StatCard
            title="Tổng đơn giao hàng"
            value={summary.tong_don_giao_hang}
            description="Đơn hàng của thành viên phụ trách"
            icon="▤"
            color="bg-blue-50 text-blue-600"
            href="/nhan-vien/don-giao-hang"
          />

          <StatCard
            title="Đơn chờ xử lý"
            value={pendingOrders}
            description="Đơn cần tiếp tục theo dõi"
            icon="◷"
            color="bg-amber-50 text-amber-600"
            href="/nhan-vien/don-giao-hang"
          />
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Tình trạng đơn giao hàng"
            description="Phân bổ đơn hàng theo trạng thái hiện tại."
            href="/nhan-vien/don-giao-hang"
            linkLabel="Danh sách đơn"
          />

          <div className="mt-6 flex flex-wrap items-center gap-8">
            <div className="flex h-36 w-36 shrink-0 flex-col items-center justify-center rounded-full border-[10px] border-primary-light">
              <p className="text-3xl font-bold text-text-primary">
                {formatNumber(summary.tong_don_giao_hang)}
              </p>
              <p className="mt-1 text-xs text-text-muted">Tổng số đơn</p>
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              {STATUS_ITEMS.map((item) => {
                const value = statusValues[item.key];
                const percent =
                  statusTotal > 0 ? (value / statusTotal) * 100 : 0;

                const config = STATUS_CONFIG[item.key];

                return (
                  <div key={item.key}>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${config.dot}`}
                        />
                        <span className="text-xs text-text-secondary">
                          {item.label}
                        </span>
                      </div>

                      <span className="text-xs font-semibold tabular-nums text-text-primary">
                        {formatNumber(value)}
                      </span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-background-secondary">
                      <div
                        className={`h-full rounded-full ${config.dot} transition-all duration-500`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-5">
            <div className="rounded-xl bg-amber-50 p-4">
              <p className="text-xs font-medium text-amber-700">
                Đơn chờ xử lý
              </p>
              <p className="mt-2 text-xl font-bold text-amber-800">
                {formatNumber(pendingOrders)}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-medium text-blue-700">
                Đơn đang thực hiện
              </p>
              <p className="mt-2 text-xl font-bold text-blue-800">
                {formatNumber(activeOrders)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Thành viên mới"
            description="5 thành viên được phân công gần đây nhất."
            href="/nhan-vien/thanh-vien"
          />

          <div className="mt-5 divide-y divide-border">
            {loading && !overview ? (
              <div className="space-y-4 py-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-12 animate-pulse rounded-lg bg-background-secondary"
                  />
                ))}
              </div>
            ) : overview?.thanh_vien_moi.length ? (
              overview.thanh_vien_moi.map((member) => (
                <Link
                  key={member.id}
                  href={`/nhan-vien/thanh-vien/${member.id}`}
                  className="flex items-center gap-3 py-4 transition hover:bg-background-secondary/60"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary">
                    {member.ho_ten?.trim().charAt(0).toUpperCase() || "N"}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text-primary">
                      {member.ho_ten || "Chưa cập nhật"}
                    </p>

                    <p className="mt-1 truncate text-xs text-text-muted">
                      {member.so_dien_thoai ||
                        member.email ||
                        "Chưa có liên hệ"}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-xs font-semibold text-primary">
                      {formatNumber(member.so_luong_the)} thẻ
                    </p>
                    <p className="mt-1 text-[10px] text-text-muted">
                      {formatDate(member.ngay_tao)}
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <EmptyState message="Chưa có thành viên được phân công." />
            )}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border p-5 sm:p-6">
          <SectionHeader
            title="Đơn giao hàng gần đây"
            description="Các đơn mới nhất thuộc thành viên bạn đang phụ trách."
            href="/nhan-vien/don-giao-hang"
          />
        </div>

        {loading && !overview ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-lg bg-background-secondary"
              />
            ))}
          </div>
        ) : overview?.don_gan_day.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-border bg-background-secondary/60">
                  <th className="px-5 py-3 text-xs font-semibold text-text-muted">
                    Mã đơn hàng
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-text-muted">
                    Thành viên
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-text-muted">
                    Đơn vị vận chuyển
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-text-muted">
                    Trạng thái
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-text-muted">
                    Ngày tạo
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {overview.don_gan_day.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-background-secondary/40"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-primary">
                        {order.ma_don_giao}
                      </p>
                      <p className="mt-1 text-[11px] text-text-muted">
                        {order.ma_van_don || "Chưa có mã vận đơn"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-text-primary">
                        {order.ho_ten_thanh_vien || "Chưa cập nhật"}
                      </p>
                      <p className="mt-1 text-xs text-text-muted">
                        {order.so_dien_thoai_thanh_vien || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-text-secondary">
                      {order.don_vi_van_chuyen || "Chưa cập nhật"}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={order.trang_thai} />
                    </td>

                    <td className="px-5 py-4 text-xs text-text-secondary">
                      {formatDate(order.ngay_tao)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState message="Chưa có đơn giao hàng nào." />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background-secondary/30 px-5 py-4">
          <p className="text-xs text-text-muted">
            Hiển thị tối đa 5 đơn giao hàng gần đây.
          </p>

          <Link
            href="/nhan-vien/don-giao-hang"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Xem toàn bộ đơn hàng →
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/nhan-vien/thanh-vien"
          className="group flex items-center justify-between rounded-2xl border border-border bg-card p-5 transition hover:border-primary/30 hover:shadow-md"
        >
          <div>
            <p className="font-bold text-text-primary">Quản lý thành viên</p>
            <p className="mt-1 text-xs text-text-muted">
              Tra cứu hồ sơ và kích hoạt thẻ thành viên.
            </p>
          </div>

          <span className="text-xl text-primary transition group-hover:translate-x-1">
            →
          </span>
        </Link>

        <Link
          href="/nhan-vien/don-giao-hang"
          className="group flex items-center justify-between rounded-2xl border border-border bg-card p-5 transition hover:border-primary/30 hover:shadow-md"
        >
          <div>
            <p className="font-bold text-text-primary">
              Theo dõi đơn giao hàng
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Xem mã vận đơn và trạng thái giao hàng.
            </p>
          </div>

          <span className="text-xl text-primary transition group-hover:translate-x-1">
            →
          </span>
        </Link>
      </section>
    </div>
  );
}
