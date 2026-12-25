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

export function useAdminCardTemplates() {
  const [data, setData] = useState<AdminCardTemplateListResponse>({
    rows: [],
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TemplateStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTemplates = useCallback(
    async (signal?: AbortSignal) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(data.limit),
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
          signal,
        },
      );

      const result: ApiResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Không thể tải danh sách mẫu thẻ.");
      }

      return result.data;
    },
    [page, data.limit, search, status],
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchTemplates(controller.signal)
      .then((result) => {
        if (!active) return;
        setData(result);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) return;

        setError(
          err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu.",
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetchTemplates, refreshKey]);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
    setLoading(true);
  }, []);

  const handleStatusChange = useCallback((value: TemplateStatusFilter) => {
    setStatus(value);
    setPage(1);
    setLoading(true);
  }, []);

  const handlePageChange = useCallback((value: number) => {
    setPage(value);
    setLoading(true);
  }, []);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setRefreshKey((current) => current + 1);
  }, []);

  return {
    data,
    search,
    status,
    page,
    loading,
    error,
    handleSearch,
    handleStatusChange,
    handlePageChange,
    handleRefresh,
  };
}
