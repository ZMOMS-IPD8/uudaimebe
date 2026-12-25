"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  AdminProductListResponse,
  ProductStatusFilter,
} from "./product-types";

type ApiResponse = {
  success: boolean;
  data?: AdminProductListResponse;
  message?: string;
};

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 10;

function isValidPageSize(value: number) {
  return PAGE_SIZE_OPTIONS.some((option) => option === value);
}

export function useAdminProducts() {
  const [data, setData] = useState<AdminProductListResponse>({
    rows: [],
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ProductStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = useCallback(
    async (signal: AbortSignal) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (status === "active") {
        params.set("trangThai", "true");
      } else if (status === "inactive") {
        params.set("trangThai", "false");
      }

      const response = await fetch(
        `/api/quan-tri/san-pham?${params.toString()}`,
        {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
          signal,
        },
      );

      const result: ApiResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Không thể tải danh sách sản phẩm.");
      }

      return result.data;
    },
    [page, limit, search, status],
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadProducts() {
      try {
        const result = await fetchProducts(controller.signal);

        if (!active) return;

        setData(result);
        setError("");
      } catch (err) {
        if (!active || controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải danh sách sản phẩm.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetchProducts, refreshKey]);

  const handleSearch = useCallback((value: string) => {
    setLoading(true);
    setError("");
    setSearch(value);
    setPage(1);
  }, []);

  const handleStatusChange = useCallback((value: ProductStatusFilter) => {
    setLoading(true);
    setError("");
    setStatus(value);
    setPage(1);
  }, []);

  const handlePageChange = useCallback((value: number) => {
    if (!Number.isSafeInteger(value) || value < 1) return;

    setLoading(true);
    setError("");
    setPage(value);
  }, []);

  const handleLimitChange = useCallback((value: number) => {
    if (!isValidPageSize(value)) return;

    setLoading(true);
    setError("");
    setLimit(value);
    setPage(1);
  }, []);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setError("");
    setRefreshKey((current) => current + 1);
  }, []);

  return {
    data,
    search,
    status,
    page,
    limit,
    loading,
    error,
    handleSearch,
    handleStatusChange,
    handlePageChange,
    handleLimitChange,
    handleRefresh,
  };
}
