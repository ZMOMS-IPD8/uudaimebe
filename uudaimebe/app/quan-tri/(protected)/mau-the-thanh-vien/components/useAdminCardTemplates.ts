"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  AdminCardTemplateListResponse,
  TemplateStatusFilter,
} from "./card-template-types";

type ApiResponse = {
  success: boolean;
  data?: AdminCardTemplateListResponse;
  message?: string;
};

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 10;

function isValidPageSize(value: number) {
  return PAGE_SIZE_OPTIONS.some((size) => size === value);
}

export function useAdminCardTemplates() {
  const [data, setData] = useState<AdminCardTemplateListResponse>({
    rows: [],
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TemplateStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTemplates = useCallback(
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
        `/api/quan-tri/mau-the-thanh-vien?${params.toString()}`,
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
        throw new Error(result.message || "Không thể tải danh sách mẫu thẻ.");
      }

      return result.data;
    },
    [page, limit, search, status],
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadTemplates() {
      try {
        const result = await fetchTemplates(controller.signal);

        if (controller.signal.aborted) return;

        setData(result);
        setError("");
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải danh sách mẫu thẻ.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadTemplates();

    return () => {
      controller.abort();
    };
  }, [fetchTemplates, refreshKey]);

  const handleSearch = useCallback(
    (value: string) => {
      const nextSearch = value.trim();

      setError("");
      setLoading(true);

      if (nextSearch === search && page === 1) {
        setRefreshKey((current) => current + 1);
        return;
      }

      setSearch(nextSearch);
      setPage(1);
    },
    [search, page],
  );

  const handleStatusChange = useCallback(
    (value: TemplateStatusFilter) => {
      setError("");
      setLoading(true);

      if (value === status && page === 1) {
        setRefreshKey((current) => current + 1);
        return;
      }

      setStatus(value);
      setPage(1);
    },
    [status, page],
  );

  const handlePageChange = useCallback(
    (value: number) => {
      if (!Number.isSafeInteger(value)) return;
      if (value < 1 || value > data.totalPages || value === page) return;

      setError("");
      setLoading(true);
      setPage(value);
    },
    [page, data.totalPages],
  );

  const handleLimitChange = useCallback(
    (value: number) => {
      if (!isValidPageSize(value) || value === limit) return;

      setError("");
      setLoading(true);
      setLimit(value);
      setPage(1);
    },
    [limit],
  );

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
