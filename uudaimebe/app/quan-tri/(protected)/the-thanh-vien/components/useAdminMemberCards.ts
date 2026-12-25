"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  AdminMemberCard,
  MemberCardApiResponse,
  MemberCardListData,
  MemberCardTemplateListData,
  MemberCardTemplateOption,
} from "./member-card-types";

const PAGE_LIMIT = 20;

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
    let cancelled = false;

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
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          },
        );

        const result =
          (await response.json()) as MemberCardApiResponse<MemberCardTemplateListData>;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Không thể tải danh sách mẫu thẻ.");
        }

        if (!cancelled) {
          setTemplates(result.data.rows);
        }
      } catch {
        if (!cancelled) {
          setTemplates([]);
        }
      }
    }

    void loadTemplates();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams({
      search,
      soDienThoai: phone,
      trangThai: status,
      mauTheId: templateId,
      tuNgayKichHoat: activatedFrom,
      denNgayKichHoat: activatedTo,
      page: String(page),
      limit: String(PAGE_LIMIT),
    });

    async function loadMemberCards() {
      try {
        const response = await fetch(
          `/api/quan-tri/the-thanh-vien?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          },
        );

        const result =
          (await response.json()) as MemberCardApiResponse<MemberCardListData>;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không thể tải danh sách thẻ thành viên.",
          );
        }

        if (cancelled) return;

        setListData(result.data);
        setError("");
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách thẻ thành viên.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadMemberCards();

    return () => {
      cancelled = true;
    };
  }, [
    search,
    phone,
    status,
    templateId,
    activatedFrom,
    activatedTo,
    page,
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

    if (unchanged && page === 1) {
      setLoading(true);
      setReloadKey((current) => current + 1);
      return;
    }

    setLoading(true);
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

    const unchanged =
      !search &&
      !phone &&
      !status &&
      !templateId &&
      !activatedFrom &&
      !activatedTo;

    if (unchanged && page === 1) {
      setLoading(true);
      setReloadKey((current) => current + 1);
      return;
    }

    setLoading(true);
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
      if (!listData) return;
      if (nextPage < 1 || nextPage > listData.totalPages) return;

      setLoading(true);
      setPage(nextPage);
      setSelectedCard(null);
      setActionError("");
      setActionMessage("");
    },
    [listData],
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
    handleRefresh,
  };
}
