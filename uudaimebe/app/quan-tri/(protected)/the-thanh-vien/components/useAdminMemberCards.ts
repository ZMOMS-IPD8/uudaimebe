"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  AdminMemberCard,
  MemberCardApiResponse,
  MemberCardListData,
  MemberCardTemplateListData,
  MemberCardTemplateOption,
} from "./member-card-types";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 10;

function isValidPageSize(value: number) {
  return PAGE_SIZE_OPTIONS.some((size) => size === value);
}

export function useAdminMemberCards() {
  const [searchInput, setSearchInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [statusInput, setStatusInput] = useState("");
  const [templateInput, setTemplateInput] = useState("");
  const [activatedFromInput, setActivatedFromInput] = useState("");
  const [activatedToInput, setActivatedToInput] = useState("");

  const [search, setSearch] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [activatedFrom, setActivatedFrom] = useState("");
  const [activatedTo, setActivatedTo] = useState("");

  const [templates, setTemplates] = useState<MemberCardTemplateOption[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [listData, setListData] = useState<MemberCardListData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedCard, setSelectedCard] = useState<AdminMemberCard | null>(
    null,
  );
  const [detailLoading, setDetailLoading] = useState(false);

  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadTemplates() {
      try {
        const params = new URLSearchParams({
          trangThai: "true",
          page: "1",
          limit: "100",
        });

        const response = await fetch(
          `/api/quan-tri/mau-the-thanh-vien?${params.toString()}`,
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
          (await response.json()) as MemberCardApiResponse<MemberCardTemplateListData>;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Không thể tải danh sách mẫu thẻ.");
        }

        if (controller.signal.aborted) return;

        setTemplates(result.data.rows);
      } catch {
        if (!controller.signal.aborted) {
          setTemplates([]);
        }
      }
    }

    void loadTemplates();

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMemberCards() {
      try {
        const params = new URLSearchParams({
          search,
          soDienThoai: phone,
          trangThai: status,
          mauTheId: templateId,
          tuNgayKichHoat: activatedFrom,
          denNgayKichHoat: activatedTo,
          page: String(page),
          limit: String(limit),
        });

        const response = await fetch(
          `/api/quan-tri/the-thanh-vien?${params.toString()}`,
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
          (await response.json()) as MemberCardApiResponse<MemberCardListData>;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không thể tải danh sách thẻ thành viên.",
          );
        }

        if (controller.signal.aborted) return;

        setListData(result.data);
        setError("");
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách thẻ thành viên.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadMemberCards();

    return () => {
      controller.abort();
    };
  }, [
    search,
    phone,
    status,
    templateId,
    activatedFrom,
    activatedTo,
    page,
    limit,
    reloadKey,
  ]);

  const handleSearch = useCallback(() => {
    const nextSearch = searchInput.trim();
    const nextPhone = phoneInput.trim();
    const nextStatus = statusInput;
    const nextTemplateId = templateInput;
    const nextActivatedFrom = activatedFromInput;
    const nextActivatedTo = activatedToInput;

    if (
      nextActivatedFrom &&
      nextActivatedTo &&
      nextActivatedFrom > nextActivatedTo
    ) {
      setError("Ngày bắt đầu không được lớn hơn ngày kết thúc.");
      return;
    }

    setError("");
    setActionError("");
    setActionMessage("");
    setSelectedCard(null);

    const unchanged =
      nextSearch === search &&
      nextPhone === phone &&
      nextStatus === status &&
      nextTemplateId === templateId &&
      nextActivatedFrom === activatedFrom &&
      nextActivatedTo === activatedTo;

    setLoading(true);

    if (unchanged && page === 1) {
      setReloadKey((current) => current + 1);
      return;
    }

    setPage(1);
    setSearch(nextSearch);
    setPhone(nextPhone);
    setStatus(nextStatus);
    setTemplateId(nextTemplateId);
    setActivatedFrom(nextActivatedFrom);
    setActivatedTo(nextActivatedTo);
  }, [
    searchInput,
    phoneInput,
    statusInput,
    templateInput,
    activatedFromInput,
    activatedToInput,
    search,
    phone,
    status,
    templateId,
    activatedFrom,
    activatedTo,
    page,
  ]);

  const handleReset = useCallback(() => {
    setSearchInput("");
    setPhoneInput("");
    setStatusInput("");
    setTemplateInput("");
    setActivatedFromInput("");
    setActivatedToInput("");

    setError("");
    setActionError("");
    setActionMessage("");
    setSelectedCard(null);
    setLoading(true);

    const unchanged =
      !search &&
      !phone &&
      !status &&
      !templateId &&
      !activatedFrom &&
      !activatedTo;

    if (unchanged && page === 1) {
      setReloadKey((current) => current + 1);
      return;
    }

    setPage(1);
    setSearch("");
    setPhone("");
    setStatus("");
    setTemplateId("");
    setActivatedFrom("");
    setActivatedTo("");
  }, [search, phone, status, templateId, activatedFrom, activatedTo, page]);

  const handleView = useCallback(async (card: AdminMemberCard) => {
    setSelectedCard(card);
    setDetailLoading(true);
    setActionError("");
    setActionMessage("");

    try {
      const response = await fetch(`/api/quan-tri/the-thanh-vien/${card.id}`, {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const result =
        (await response.json()) as MemberCardApiResponse<AdminMemberCard>;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Không thể tải thông tin thẻ thành viên.",
        );
      }

      setSelectedCard(result.data);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Không thể tải thông tin thẻ thành viên.",
      );
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const handleCloseDetail = useCallback(() => {
    if (cancelLoading) return;

    setSelectedCard(null);
    setDetailLoading(false);
    setActionError("");
  }, [cancelLoading]);

  const handleCancel = useCallback(
    async (reason: string) => {
      if (!selectedCard || cancelLoading) return;

      setCancelLoading(true);
      setActionError("");
      setActionMessage("");

      try {
        const response = await fetch(
          `/api/quan-tri/the-thanh-vien/${selectedCard.id}`,
          {
            method: "PATCH",
            credentials: "same-origin",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({ reason }),
          },
        );

        const result = (await response.json()) as {
          success: boolean;
          message?: string;
        };

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Không thể hủy thẻ thành viên.");
        }

        setCancelDialogOpen(false);

        setSelectedCard((current) =>
          current
            ? {
                ...current,
                trang_thai: "da_huy",
              }
            : null,
        );

        setActionMessage("Hủy thẻ thành viên thành công.");

        setLoading(true);
        setReloadKey((current) => current + 1);
      } catch (err) {
        setActionError(
          err instanceof Error ? err.message : "Không thể hủy thẻ thành viên.",
        );
      } finally {
        setCancelLoading(false);
      }
    },
    [selectedCard, cancelLoading],
  );

  const handlePageChange = useCallback(
    (nextPage: number) => {
      if (!Number.isSafeInteger(nextPage)) return;
      if (!listData) return;
      if (nextPage < 1 || nextPage > listData.totalPages) return;
      if (nextPage === page) return;

      setLoading(true);
      setError("");
      setSelectedCard(null);
      setActionError("");
      setActionMessage("");
      setPage(nextPage);
    },
    [listData, page],
  );

  const handleLimitChange = useCallback(
    (nextLimit: number) => {
      if (!isValidPageSize(nextLimit) || nextLimit === limit) return;

      setLoading(true);
      setError("");
      setSelectedCard(null);
      setActionError("");
      setActionMessage("");
      setLimit(nextLimit);
      setPage(1);
    },
    [limit],
  );

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setError("");
    setActionError("");
    setActionMessage("");
    setReloadKey((current) => current + 1);
  }, []);

  return {
    searchInput,
    phoneInput,
    statusInput,
    templateInput,
    activatedFromInput,
    activatedToInput,
    setSearchInput,
    setPhoneInput,
    setStatusInput,
    setTemplateInput,
    setActivatedFromInput,
    setActivatedToInput,
    templates,
    listData,
    loading,
    error,
    actionError,
    actionMessage,
    selectedCard,
    detailLoading,
    cancelDialogOpen,
    cancelLoading,
    setActionError,
    setActionMessage,
    setCancelDialogOpen,
    handleSearch,
    handleReset,
    handleView,
    handleCloseDetail,
    handleCancel,
    handlePageChange,
    handleLimitChange,
    handleRefresh,
  };
}
