"use client";

import { useCallback, useEffect, useState } from "react";

import type { MemberApiResponse, MemberListData } from "./member-types";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 10;

function isValidPageSize(value: number) {
  return PAGE_SIZE_OPTIONS.some((size) => size === value);
}

export function useAdminMembers() {
  const [searchInput, setSearchInput] = useState("");
  const [typeInput, setTypeInput] = useState("");
  const [statusInput, setStatusInput] = useState("");

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  const [data, setData] = useState<MemberListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMembers() {
      try {
        const params = new URLSearchParams({
          search,
          loaiThanhVien: type,
          page: String(page),
          limit: String(limit),
        });

        if (status !== "") {
          params.set("trangThai", status);
        }

        const response = await fetch(
          `/api/quan-tri/thanh-vien?${params.toString()}`,
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
            signal: controller.signal,
          },
        );

        const result =
          (await response.json()) as MemberApiResponse<MemberListData>;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không thể tải danh sách thành viên.",
          );
        }

        if (controller.signal.aborted) return;

        setData(result.data);
        setError("");
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải danh sách thành viên.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadMembers();

    return () => {
      controller.abort();
    };
  }, [search, type, status, page, limit, reloadKey]);

  const handleSearch = useCallback(() => {
    const nextSearch = searchInput.trim();
    const nextType = typeInput;
    const nextStatus = statusInput;

    const unchanged =
      nextSearch === search && nextType === type && nextStatus === status;

    setError("");
    setLoading(true);

    if (unchanged && page === 1) {
      setReloadKey((current) => current + 1);
      return;
    }

    setSearch(nextSearch);
    setType(nextType);
    setStatus(nextStatus);
    setPage(1);
  }, [searchInput, typeInput, statusInput, search, type, status, page]);

  const handleReset = useCallback(() => {
    setSearchInput("");
    setTypeInput("");
    setStatusInput("");

    setError("");
    setLoading(true);

    const unchanged = search === "" && type === "" && status === "";

    if (unchanged && page === 1) {
      setReloadKey((current) => current + 1);
      return;
    }

    setSearch("");
    setType("");
    setStatus("");
    setPage(1);
  }, [search, type, status, page]);

  const handlePageChange = useCallback(
    (nextPage: number) => {
      if (!Number.isSafeInteger(nextPage)) return;
      if (nextPage < 1 || nextPage === page) return;

      const maxPage = data?.totalPages ?? 1;

      if (nextPage > maxPage) return;

      setLoading(true);
      setError("");
      setPage(nextPage);
    },
    [page, data],
  );

  const handleLimitChange = useCallback(
    (nextLimit: number) => {
      if (!isValidPageSize(nextLimit) || nextLimit === limit) return;

      setLoading(true);
      setError("");
      setLimit(nextLimit);
      setPage(1);
    },
    [limit],
  );

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setError("");
    setReloadKey((current) => current + 1);
  }, []);

  return {
    searchInput,
    typeInput,
    statusInput,
    setSearchInput,
    setTypeInput,
    setStatusInput,
    data,
    loading,
    error,
    total: data?.total ?? 0,
    limit,
    handleSearch,
    handleReset,
    handlePageChange,
    handleLimitChange,
    handleRefresh,
  };
}
