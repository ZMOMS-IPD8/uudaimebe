"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import OrderManagerDetail from "./OrderManagerDetail";

type Order = {
  id: string;
  ma_don_giao: string;
  ten_nguoi_nhan: string;
  so_dien_thoai_nhan: string;
  trang_thai: string;
  ngay_tao: string;
  tong_so_san_pham: number;
  tong_so_luong: number;
  don_vi_van_chuyen: string | null;
  ma_van_don: string | null;
};

const statuses = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "cho_xu_ly", label: "Chờ xử lý" },
  { value: "da_xac_nhan", label: "Đã xác nhận" },
  { value: "dang_giao", label: "Đang giao" },
  { value: "giao_thanh_cong", label: "Giao thành công" },
  { value: "da_huy", label: "Đơn đã hủy" },
  { value: "tu_choi", label: "Đã từ chối" },
];

const statusLabels: Record<string, string> = {
  cho_xu_ly: "Chờ xử lý",
  da_xac_nhan: "Đã xác nhận",
  dang_giao: "Đang giao",
  giao_thanh_cong: "Giao thành công",
  da_huy: "Đơn đã hủy",
  tu_choi: "Đã từ chối",
};

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function statusClass(status: string) {
  const classes: Record<string, string> = {
    cho_xu_ly: "bg-amber-50 text-amber-700",
    da_xac_nhan: "bg-blue-50 text-blue-700",
    dang_giao: "bg-violet-50 text-violet-700",
    giao_thanh_cong: "bg-emerald-50 text-emerald-700",
    da_huy: "bg-slate-100 text-slate-600",
    tu_choi: "bg-red-50 text-red-700",
  };

  return classes[status] ?? "bg-slate-100 text-slate-600";
}

export default function OrderManagerList() {
  const searchParams = useSearchParams();

  const initialStatus = searchParams.get("status") ?? "";

  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(
    statuses.some((item) => item.value === initialStatus) ? initialStatus : "",
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const loadOrders = useCallback(
    async (signal: AbortSignal) => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (status) {
          params.set("status", status);
        }

        const query = params.toString();

        const response = await fetch(
          `/api/quan-ly-don-hang/don-giao-hang${query ? `?${query}` : ""}`,
          {
            cache: "no-store",
            signal,
          },
        );

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message ?? "Không thể tải danh sách đơn hàng.",
          );
        }

        if (!Array.isArray(result.data)) {
          throw new Error("Dữ liệu danh sách đơn hàng không hợp lệ.");
        }

        if (!signal.aborted) {
          setOrders(result.data);
        }
      } catch (err) {
        if (signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải danh sách.",
        );
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [search, status],
  );

  useEffect(() => {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      void loadOrders(controller.signal);
    }, 250);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [loadOrders, refreshKey]);

  function handleRefresh() {
    setRefreshKey((current) => current + 1);
  }

  function handleUpdated() {
    setSelectedId(null);
    handleRefresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Quản lý</p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Danh sách đơn hàng
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Kiểm tra thông tin, xem minh chứng kích hoạt, duyệt đơn và theo dõi
          quá trình giao hàng.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Tìm mã đơn, tên hoặc số điện thoại..."
          aria-label="Tìm kiếm đơn hàng"
          className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-colors focus:border-[#d7407a]"
        />

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Lọc trạng thái đơn hàng"
          className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-[#d7407a]"
        >
          {statuses.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          {loading ? "Đang tải..." : "Làm mới"}
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          <span>{error}</span>

          <button
            type="button"
            onClick={handleRefresh}
            className="shrink-0 font-semibold underline"
          >
            Thử lại
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Đơn hàng</h2>

          <span className="text-sm text-slate-500">{orders.length} đơn</span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Đang tải danh sách...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Không tìm thấy đơn hàng phù hợp.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Mã đơn</th>
                  <th className="px-5 py-4 font-semibold">Người nhận</th>
                  <th className="px-5 py-4 font-semibold">Sản phẩm</th>
                  <th className="px-5 py-4 font-semibold">Ngày tạo</th>
                  <th className="px-5 py-4 font-semibold">Trạng thái</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Thao tác
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {order.ma_don_giao}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-700">
                        {order.ten_nguoi_nhan}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {order.so_dien_thoai_nhan}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {order.tong_so_san_pham} loại
                      <span className="text-slate-400">
                        {" "}
                        · {order.tong_so_luong} sản phẩm
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {formatDate(order.ngay_tao)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass(order.trang_thai)}`}
                      >
                        {statusLabels[order.trang_thai] ?? order.trang_thai}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(order.id)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#d7407a] hover:text-[#c33169]"
                      >
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedId && (
        <OrderManagerDetail
          orderId={selectedId}
          onClose={() => setSelectedId(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}
