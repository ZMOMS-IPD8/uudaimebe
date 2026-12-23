"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type DeliveryOrder = {
  id: string;
  ma_don_giao: string;
  the_thanh_vien_id: string;
  trang_thai: string;
  tong_so_san_pham: number;
  tong_so_luong: number;
  ten_nguoi_nhan: string;
  so_dien_thoai_nhan: string;
  tinh_thanh: string | null;
  phuong_xa: string | null;
  dia_chi_cu_the: string;
  chi_tiet_dia_chi: string | null;
  don_vi_van_chuyen: string | null;
  ma_van_don: string | null;
  ngay_tao: string;
  ngay_cap_nhat: string;
  ngay_xac_nhan: string | null;
  ngay_gui_hang: string | null;
  ngay_giao_thanh_cong: string | null;
  ngay_huy: string | null;
  ngay_tu_choi: string | null;
};

type ApiResponse = {
  success: boolean;
  code: string;
  message: string;
  data: {
    items: DeliveryOrder[];
    total: number;
  } | null;
};

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    color: string;
    background: string;
    dot: string;
  }
> = {
  cho_xu_ly: {
    label: "Chờ xác nhận",
    color: "text-amber-700",
    background: "bg-amber-50",
    dot: "bg-amber-500",
  },
  da_xac_nhan: {
    label: "Đã xác nhận",
    color: "text-blue-700",
    background: "bg-blue-50",
    dot: "bg-blue-500",
  },
  dang_giao: {
    label: "Đang giao hàng",
    color: "text-indigo-700",
    background: "bg-indigo-50",
    dot: "bg-indigo-500",
  },
  giao_thanh_cong: {
    label: "Giao thành công",
    color: "text-emerald-700",
    background: "bg-emerald-50",
    dot: "bg-emerald-500",
  },
  da_huy: {
    label: "Đã hủy",
    color: "text-gray-600",
    background: "bg-gray-100",
    dot: "bg-gray-500",
  },
  tu_choi: {
    label: "Đã từ chối",
    color: "text-red-700",
    background: "bg-red-50",
    dot: "bg-red-500",
  },
};

const FILTERS = [
  { value: "tat_ca", label: "Tất cả" },
  { value: "cho_xu_ly", label: "Chờ xác nhận" },
  { value: "da_xac_nhan", label: "Đã xác nhận" },
  { value: "dang_giao", label: "Đang giao" },
  { value: "giao_thanh_cong", label: "Đã giao" },
  { value: "da_huy", label: "Đã hủy" },
  { value: "tu_choi", label: "Từ chối" },
];

function formatDate(value: string | null) {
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

function getStatus(status: string) {
  return (
    STATUS_CONFIG[status] ?? {
      label: status,
      color: "text-gray-600",
      background: "bg-gray-100",
      dot: "bg-gray-500",
    }
  );
}

function getAddress(order: DeliveryOrder) {
  return [order.dia_chi_cu_the, order.phuong_xa, order.tinh_thanh]
    .filter(Boolean)
    .join(", ");
}

function StatCard({
  label,
  value,
  description,
  icon,
  color,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-[#e7e7ec] bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#656775]">{label}</p>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
        >
          {icon}
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-[#20212a]">
        {value}
      </p>
      <p className="mt-1 text-xs text-[#9294a0]">{description}</p>
    </div>
  );
}

function OrderStatus({ status }: { status: string }) {
  const config = getStatus(status);

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${config.color} ${config.background}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

export default function VanChuyenPage() {
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [filter, setFilter] = useState("tat_ca");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/thanh-vien/don-giao-hang", {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const result: ApiResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Không thể tải danh sách đơn giao hàng.",
        );
      }

      setOrders(result.data.items ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      try {
        const response = await fetch("/api/thanh-vien/don-giao-hang", {
          method: "GET",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        });

        const result: ApiResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không thể tải danh sách đơn giao hàng.",
          );
        }

        if (active) {
          setOrders(result.data.items ?? []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Đã xảy ra lỗi khi tải dữ liệu.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  const filteredOrders =
    filter === "tat_ca"
      ? orders
      : orders.filter((order) => order.trang_thai === filter);

  const pendingCount = orders.filter((order) =>
    ["cho_xu_ly", "da_xac_nhan"].includes(order.trang_thai),
  ).length;

  const shippingCount = orders.filter(
    (order) => order.trang_thai === "dang_giao",
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.trang_thai === "giao_thanh_cong",
  ).length;

  return (
    <main className="min-h-full space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#d7407a]">
            Cộng Đồng Bầu / Thành viên
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#20212a] sm:text-3xl">
            Quà tặng & vận chuyển
          </h1>
          <p className="mt-2 text-sm text-[#656775]">
            Theo dõi các đơn hàng quà tặng từ thẻ thành viên của bạn.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#e7e7ec] bg-white px-4 text-sm font-semibold text-[#656775] transition hover:border-[#d7407a] hover:text-[#d7407a] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M20 7v5h-5" />
            <path d="M4 17v-5h5" />
            <path d="M5.64 9A7 7 0 0 1 18.36 6L20 12M4 12l1.64 6A7 7 0 0 0 18.36 15" />
          </svg>
          Làm mới
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tổng đơn hàng"
          value={orders.length}
          description="Tất cả đơn đã tạo"
          color="bg-[#fcebf2] text-[#d7407a]"
          icon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M5 4h14v16H5z" />
              <path d="M8 8h8M8 12h8M8 16h5" />
            </svg>
          }
        />
        <StatCard
          label="Đang xử lý"
          value={pendingCount}
          description="Chờ xác nhận hoặc đã xác nhận"
          color="bg-amber-50 text-amber-600"
          icon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          }
        />
        <StatCard
          label="Đang giao"
          value={shippingCount}
          description="Đơn hàng đang vận chuyển"
          color="bg-indigo-50 text-indigo-600"
          icon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M3 6h12v12H3z" />
              <path d="M15 10h4l3 4v4h-7z" />
              <circle cx="7.5" cy="18" r="1.5" />
              <circle cx="18.5" cy="18" r="1.5" />
            </svg>
          }
        />
        <StatCard
          label="Đã giao thành công"
          value={deliveredCount}
          description="Đơn hàng đã hoàn tất"
          color="bg-emerald-50 text-emerald-600"
          icon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="m8 12 2.5 2.5L16 9" />
            </svg>
          }
        />
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#e7e7ec] bg-white">
        <div className="border-b border-[#e7e7ec] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#20212a]">
                Danh sách đơn hàng
              </h2>
              <p className="mt-1 text-sm text-[#9294a0]">
                {orders.length} đơn hàng trong tài khoản
              </p>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    filter === item.value
                      ? "bg-[#d7407a] text-white"
                      : "bg-[#f8f8fa] text-[#656775] hover:bg-[#fcebf2] hover:text-[#d7407a]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-xl border border-[#e7e7ec] p-5"
              >
                <div className="h-4 w-36 rounded bg-gray-200" />
                <div className="mt-4 h-3 w-2/3 rounded bg-gray-100" />
                <div className="mt-3 h-3 w-1/2 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5M12 16h.01" />
              </svg>
            </div>
            <h3 className="mt-4 font-bold text-[#20212a]">
              Không thể tải đơn hàng
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#656775]">{error}</p>
            <button
              type="button"
              onClick={fetchOrders}
              className="mt-5 rounded-xl bg-[#d7407a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c33169]"
            >
              Thử lại
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fcebf2] text-[#d7407a]">
              <svg
                className="h-8 w-8"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M5 4h14v16H5z" />
                <path d="M8 8h8M8 12h8M8 16h4" />
              </svg>
            </div>
            <h3 className="mt-4 font-bold text-[#20212a]">
              {orders.length === 0
                ? "Bạn chưa có đơn hàng nào"
                : "Không có đơn hàng phù hợp"}
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[#9294a0]">
              {orders.length === 0
                ? "Các đơn hàng quà tặng được tạo từ thẻ thành viên đã kích hoạt sẽ hiển thị tại đây."
                : "Thử chọn trạng thái khác để xem danh sách đơn hàng."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#e7e7ec]">
            {filteredOrders.map((order) => (
              <Link
                key={order.id}
                href={`/thanh-vien/van-chuyen/${encodeURIComponent(order.ma_don_giao)}`}
                className="block p-5 transition hover:bg-[#fff9fb] sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-bold text-[#20212a]">
                        {order.ma_don_giao}
                      </span>
                      <OrderStatus status={order.trang_thai} />
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="flex items-start gap-2.5 text-sm text-[#656775]">
                        <svg
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9294a0]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <circle cx="12" cy="8" r="4" />
                          <path d="M5 21a7 7 0 0 1 14 0" />
                        </svg>
                        <span>
                          Người nhận:{" "}
                          <strong className="font-semibold text-[#20212a]">
                            {order.ten_nguoi_nhan}
                          </strong>
                        </span>
                      </div>

                      <div className="flex items-start gap-2.5 text-sm text-[#656775]">
                        <svg
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9294a0]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                          <circle cx="12" cy="10" r="2.5" />
                        </svg>
                        <span className="line-clamp-2">
                          {getAddress(order) || "Chưa có địa chỉ"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 text-sm text-[#656775]">
                        <svg
                          className="h-4 w-4 shrink-0 text-[#9294a0]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <rect x="3" y="4" width="18" height="17" rx="2" />
                          <path d="M16 2v4M8 2v4M3 10h18" />
                        </svg>
                        <span>Ngày đặt: {formatDate(order.ngay_tao)}</span>
                      </div>

                      <div className="flex items-center gap-2.5 text-sm text-[#656775]">
                        <svg
                          className="h-4 w-4 shrink-0 text-[#9294a0]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <path d="M3 6h18v12H3z" />
                          <path d="M7 10h10M7 14h6" />
                        </svg>
                        <span>
                          {order.tong_so_san_pham} sản phẩm ·{" "}
                          {order.tong_so_luong} sản phẩm được nhận
                        </span>
                      </div>
                    </div>

                    {(order.don_vi_van_chuyen || order.ma_van_don) && (
                      <div className="mt-4 rounded-xl bg-[#f8f8fa] px-4 py-3 text-xs text-[#656775]">
                        {order.don_vi_van_chuyen && (
                          <p>
                            Đơn vị vận chuyển:{" "}
                            <strong className="text-[#20212a]">
                              {order.don_vi_van_chuyen}
                            </strong>
                          </p>
                        )}
                        {order.ma_van_don && (
                          <p className="mt-1">
                            Mã vận đơn:{" "}
                            <strong className="text-[#d7407a]">
                              {order.ma_van_don}
                            </strong>
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-2 text-sm font-semibold text-[#d7407a]">
                    Xem chi tiết
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
