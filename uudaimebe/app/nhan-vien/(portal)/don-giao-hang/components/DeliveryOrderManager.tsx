"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import DeliveryOrderFilters from "./DeliveryOrderFilters";
import DeliveryOrderPagination from "./DeliveryOrderPagination";
import DeliveryOrderTable from "./DeliveryOrderTable";

import {
  DEFAULT_FILTERS,
  DEFAULT_PAGINATION,
  PAGE_SIZE_OPTIONS,
  type DeliveryOrder,
  type DeliveryOrderFilters as FilterValues,
  type DeliveryOrderPagination as Pagination,
} from "./types";

const DEFAULT_PAGE_SIZE = 20;

export default function DeliveryOrderManager() {
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);

  const [pagination, setPagination] = useState<Pagination>(DEFAULT_PAGINATION);

  const [filters, setFilters] = useState<FilterValues>(DEFAULT_FILTERS);

  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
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
          trang: String(page),
          moiTrang: String(size),
          sapXepTheo: searchFilters.sapXepTheo,
          thuTuSapXep: searchFilters.thuTuSapXep,
        });

        if (searchFilters.tuKhoa.trim()) {
          params.set("tuKhoa", searchFilters.tuKhoa.trim());
        }

        if (searchFilters.trangThai) {
          params.set("trangThai", searchFilters.trangThai);
        }

        if (searchFilters.tuNgay) {
          params.set("tuNgay", searchFilters.tuNgay);
        }

        if (searchFilters.denNgay) {
          params.set("denNgay", searchFilters.denNgay);
        }

        const response = await fetch(
          `/api/nhan-vien/don-giao-hang?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          },
        );

        const payload = await response.json();

        if (currentRequestId !== requestId.current) {
          return;
        }

        if (!response.ok || !payload.success) {
          throw new Error(
            payload.message || "Không thể tải danh sách đơn hàng.",
          );
        }

        setOrders(Array.isArray(payload.data) ? payload.data : []);

        setPagination(payload.phanTrang ?? DEFAULT_PAGINATION);
      } catch (err) {
        if (currentRequestId !== requestId.current) {
          return;
        }

        setOrders([]);

        setError(
          err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu.",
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
    const timer = window.setTimeout(() => {
      void loadOrders(1, DEFAULT_FILTERS, DEFAULT_PAGE_SIZE);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      requestId.current += 1;
    };
  }, [loadOrders]);

  const handleSearch = () => {
    if (filters.tuNgay && filters.denNgay && filters.tuNgay > filters.denNgay) {
      setError("Ngày bắt đầu không được lớn hơn ngày kết thúc.");
      return;
    }

    void loadOrders(1, filters, pageSize);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    void loadOrders(1, DEFAULT_FILTERS, pageSize);
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > pagination.tongTrang || loading) {
      return;
    }

    void loadOrders(page, filters, pageSize);
  };

  const handlePageSizeChange = (size: number) => {
    if (
      !PAGE_SIZE_OPTIONS.includes(size as (typeof PAGE_SIZE_OPTIONS)[number]) ||
      loading
    ) {
      return;
    }

    setPageSize(size);
    void loadOrders(1, filters, size);
  };

  const handleRefresh = () => {
    void loadOrders(pagination.trang, filters, pageSize);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Đơn giao hàng
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Theo dõi thông tin vận chuyển và trạng thái đơn hàng của thành viên
            bạn phụ trách.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs font-medium text-slate-500">Tổng số đơn hàng</p>

          <p className="mt-1 text-xl font-bold text-slate-800">
            {pagination.tong.toLocaleString("vi-VN")}
          </p>
        </div>
      </div>

      <DeliveryOrderFilters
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
              Thông tin thành viên, mã vận đơn, đơn vị giao hàng và trạng thái.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="text-sm font-medium text-blue-700 transition hover:text-blue-900 disabled:opacity-50"
          >
            Làm mới dữ liệu
          </button>
        </div>

        {error && (
          <div className="m-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <DeliveryOrderTable orders={orders} loading={loading} />

        <DeliveryOrderPagination
          pagination={pagination}
          loading={loading}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      </section>
    </div>
  );
}
