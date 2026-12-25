"use client";

import { useEffect, useState } from "react";

import type { MemberApiResponse, MemberListData } from "./member-types";

const PAGE_LIMIT = 20;

export function useAdminMembers() {
  const [searchInput, setSearchInput] = useState("");
  const [typeInput, setTypeInput] = useState("");
  const [statusInput, setStatusInput] = useState("");

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [data, setData] = useState<MemberListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const params = new URLSearchParams({
      search,
      loaiThanhVien: type,
      page: String(page),
      limit: String(PAGE_LIMIT),
    });

    if (status !== "") {
      params.set("trangThai", status);
    }

    fetch(`/api/quan-tri/thanh-vien?${params.toString()}`, {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        const result =
          (await response.json()) as MemberApiResponse<MemberListData>;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không thể tải danh sách thành viên.",
          );
        }

        return result.data;
      })
      .then((result) => {
        if (controller.signal.aborted) return;

        setData(result);
        setError("");
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải danh sách thành viên.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [search, type, status, page, reloadKey]);

  function handleSearch() {
    setLoading(true);
    setError("");
    setSearch(searchInput.trim());
    setType(typeInput);
    setStatus(statusInput);
    setPage(1);
    setReloadKey((current) => current + 1);
  }

  function handleReset() {
    setLoading(true);
    setError("");
    setSearchInput("");
    setTypeInput("");
    setStatusInput("");
    setSearch("");
    setType("");
    setStatus("");
    setPage(1);
    setReloadKey((current) => current + 1);
  }

  function handlePageChange(nextPage: number) {
    if (nextPage === page) return;

    const maxPage = data?.totalPages ?? 1;

    if (nextPage < 1 || nextPage > maxPage) return;

    setLoading(true);
    setError("");
    setPage(nextPage);
  }

  function handleRefresh() {
    setLoading(true);
    setError("");
    setReloadKey((current) => current + 1);
  }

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
    handleSearch,
    handleReset,
    handlePageChange,
    handleRefresh,
  };
}
