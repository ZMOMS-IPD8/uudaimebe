"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  AdminDeliveryOrder,
  AdminDeliveryOrderApiResponse,
  AdminDeliveryOrderListData,
  AdminShippingInput,
  DeliveryOrderFilters,
} from "./delivery-order-types";

const INITIAL_FILTERS: DeliveryOrderFilters = {
  search: "",
  trangThai: "",
  tuNgay: "",
  denNgay: "",
};

async function readResponse<T>(response: Response): Promise<T> {
  const result = (await response.json()) as AdminDeliveryOrderApiResponse<T>;

  if (!response.ok || !result.success || result.data === undefined) {
    throw new Error(result.message || "Không thể tải dữ liệu đơn hàng.");
  }

  return result.data;
}

export function useAdminDeliveryOrders() {
  const [inputFilters, setInputFilters] =
    useState<DeliveryOrderFilters>(INITIAL_FILTERS);
  const [filters, setFilters] = useState<DeliveryOrderFilters>(INITIAL_FILTERS);

  const [data, setData] = useState<AdminDeliveryOrderListData>({
    rows: [],
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminDeliveryOrder | null>(
    null,
  );
  const [shippingOrder, setShippingOrder] = useState<AdminDeliveryOrder | null>(
    null,
  );
  const [reloadKey, setReloadKey] = useState(0);

  const updateInputFilter = useCallback(
    <K extends keyof DeliveryOrderFilters>(
      key: K,
      value: DeliveryOrderFilters[K],
    ) => {
      setInputFilters((current) => ({
        ...current,
        [key]: value,
      }));
    },
    [],
  );

  const handleSearch = useCallback(() => {
    if (
      inputFilters.tuNgay &&
      inputFilters.denNgay &&
      inputFilters.tuNgay > inputFilters.denNgay
    ) {
      setError("Ngày bắt đầu không được lớn hơn ngày kết thúc.");
      return;
    }

    setError("");
    setFilters({ ...inputFilters });
    setPage(1);
  }, [inputFilters]);

  const handleReset = useCallback(() => {
    setInputFilters(INITIAL_FILTERS);
    setFilters(INITIAL_FILTERS);
    setPage(1);
    setError("");
  }, []);

  const refresh = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(Math.max(1, nextPage));
  }, []);

  const handleLimitChange = useCallback((nextLimit: number) => {
    setLimit(nextLimit);
    setPage(1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      setLoading(true);
      setRefreshing(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });

        if (filters.search.trim()) {
          params.set("search", filters.search.trim());
        }

        if (filters.trangThai) {
          params.set("trangThai", filters.trangThai);
        }

        if (filters.tuNgay) {
          params.set("tuNgay", filters.tuNgay);
        }

        if (filters.denNgay) {
          params.set("denNgay", filters.denNgay);
        }

        const response = await fetch(
          `/api/quan-tri/don-giao-hang?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result = await readResponse<AdminDeliveryOrderListData>(response);

        setData(result);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Không thể tải danh sách đơn giao hàng.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    loadOrders();

    return () => controller.abort();
  }, [filters, page, limit, reloadKey]);

  const handleView = useCallback((order: AdminDeliveryOrder) => {
    setSelectedOrder(order);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedOrder(null);
  }, []);

  const handleOpenShipping = useCallback((order: AdminDeliveryOrder) => {
    if (order.trang_thai !== "dang_giao") return;

    setActionError("");
    setShippingOrder(order);
  }, []);

  const handleCloseShipping = useCallback(() => {
    if (saving) return;

    setShippingOrder(null);
    setActionError("");
  }, [saving]);

  const handleUpdateShipping = useCallback(
    async (input: AdminShippingInput) => {
      if (!shippingOrder) return;

      setSaving(true);
      setActionError("");

      try {
        const response = await fetch(
          `/api/quan-tri/don-giao-hang/${shippingOrder.id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
          },
        );

        const result =
          (await response.json()) as AdminDeliveryOrderApiResponse<unknown>;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Không thể cập nhật thông tin vận chuyển.",
          );
        }

        setShippingOrder(null);
        setSelectedOrder(null);
        setReloadKey((current) => current + 1);
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : "Không thể cập nhật thông tin vận chuyển.",
        );
      } finally {
        setSaving(false);
      }
    },
    [shippingOrder],
  );

  return {
    inputFilters,
    filters,
    data,
    page,
    limit,
    loading,
    refreshing,
    saving,
    error,
    actionError,
    selectedOrder,
    shippingOrder,
    orders: data.rows,
    updateInputFilter,
    handleSearch,
    handleReset,
    handlePageChange,
    handleLimitChange,
    handleView,
    handleCloseDetail,
    handleOpenShipping,
    handleCloseShipping,
    handleUpdateShipping,
    refresh,
  };
}
