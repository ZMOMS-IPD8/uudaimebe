"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import OrderManagerDetail from "./OrderManagerDetail";
import OrderManagerFilters from "./OrderManagerFilters";
import OrderManagerPagination from "./OrderManagerPagination";
import OrderManagerTable from "./OrderManagerTable";

import {
  DEFAULT_FILTERS,
  DEFAULT_PAGINATION,
  PAGE_SIZE_OPTIONS,
  type OrderManagerFilters as FilterValues,
  type OrderManagerOrder,
  type OrderManagerPagination as Pagination,
} from "./types";

const DEFAULT_PAGE_SIZE = 20;

type ListResponse = {
  success: boolean;
  message?: string;
  data?: OrderManagerOrder[];
  pagination?: Pagination;
};

export default function OrderManagerList() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") ?? "";

  const [orders, setOrders] = useState<OrderManagerOrder[]>([]);
  const [pagination, setPagination] = useState<Pagination>(DEFAULT_PAGINATION);

  const [filters, setFilters] = useState<FilterValues>({
    ...DEFAULT_FILTERS,
    status: initialStatus,
  });

  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  const loadOrders = useCallback(
    async (page: number, searchFilters: FilterValues, size: number) => {
      const currentRequestId = ++requestId.current;

      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(size),
          sortBy: searchFilters.sortBy,
          sortOrder: searchFilters.sortOrder,
        });

        if (searchFilters.search.trim()) {
          params.set("search", searchFilters.search.trim());
        }

        if (searchFilters.status) {
          params.set("status", searchFilters.status);
        }

        if (searchFilters.carrier) {
          params.set("carrier", searchFilters.carrier);
        }

        if (searchFilters.fromDate) {
          params.set("fromDate", searchFilters.fromDate);
        }

        if (searchFilters.toDate) {
          params.set("toDate", searchFilters.toDate);
        }

        const response = await fetch(
          `/api/quan-ly-don-hang/don-giao-hang?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          },
        );

        const payload = (await response.json()) as ListResponse;

        if (currentRequestId !== requestId.current) {
          return;
        }

        if (!response.ok || !payload.success) {
          throw new Error(
            payload.message || "Không thể tải danh sách đơn hàng.",
          );
        }

        if (!Array.isArray(payload.data) || !payload.pagination) {
          throw new Error("Dữ liệu danh sách đơn hàng không hợp lệ.");
        }

        setOrders(payload.data);
        setPagination(payload.pagination);
      } catch (err) {
        if (currentRequestId !== requestId.current) {
          return;
        }

        setOrders([]);
        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải danh sách đơn hàng.",
        );
      } finally {
        if (currentRequestId === requestId.current) {
          setLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;

    const initialFilters: FilterValues = {
      ...DEFAULT_FILTERS,
      status: initialStatus,
    };

    async function initialize() {
      if (cancelled) return;

      await loadOrders(1, initialFilters, DEFAULT_PAGE_SIZE);
    }

    void initialize();

    return () => {
      cancelled = true;
      requestId.current += 1;
    };
  }, [loadOrders, initialStatus]);

  function handleSearch() {
    if (
      filters.fromDate &&
      filters.toDate &&
      filters.fromDate > filters.toDate
    ) {
      setError("Ngày bắt đầu không được lớn hơn ngày kết thúc.");
      return;
    }

    void loadOrders(1, filters, pageSize);
  }

  function handleReset() {
    const resetFilters: FilterValues = {
      ...DEFAULT_FILTERS,
      status: "",
    };

    setFilters(resetFilters);
    void loadOrders(1, resetFilters, pageSize);
  }

  function handlePageChange(page: number) {
    if (
      loading ||
      page < 1 ||
      page > pagination.totalPages ||
      page === pagination.page
    ) {
      return;
    }

    void loadOrders(page, filters, pageSize);
  }

  function handlePageSizeChange(size: number) {
    if (
      loading ||
      !PAGE_SIZE_OPTIONS.includes(size as (typeof PAGE_SIZE_OPTIONS)[number])
    ) {
      return;
    }

    setPageSize(size);
    void loadOrders(1, filters, size);
  }

  function handleRefresh() {
    void loadOrders(pagination.page, filters, pageSize);
  }

  function handleUpdated() {
    setSelectedId(null);
    void loadOrders(pagination.page, filters, pageSize);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Quản lý</p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Danh sách đơn hàng
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Kiểm tra thông tin người nhận, minh chứng kích hoạt thẻ, duyệt đơn
            và theo dõi quá trình giao hàng.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Tổng số đơn hàng</p>

          <p className="mt-1 text-xl font-bold text-slate-900">
            {pagination.total.toLocaleString("vi-VN")}
          </p>
        </div>
      </div>

      <OrderManagerFilters
        filters={filters}
        loading={loading}
        onChange={setFilters}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="font-semibold text-slate-800">Danh sách đơn hàng</h2>

            <p className="mt-1 text-xs text-slate-500">
              Thông tin người nhận, sản phẩm, mã vận đơn và trạng thái xử lý.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="text-sm font-medium text-[#c33169] transition hover:text-[#a92355] disabled:opacity-50"
          >
            {loading ? "Đang tải..." : "Làm mới dữ liệu"}
          </button>
        </div>

        {error && (
          <div className="m-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <span>{error}</span>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="shrink-0 font-semibold underline disabled:opacity-50"
            >
              Thử lại
            </button>
          </div>
        )}

        <OrderManagerTable
          orders={orders}
          loading={loading}
          onViewDetail={setSelectedId}
        />

        <OrderManagerPagination
          pagination={pagination}
          loading={loading}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      </section>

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
