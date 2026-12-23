"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import MemberSearch from "./MemberSearch";
import MemberTable from "./MemberTable";
import MemberPagination from "./MemberPagination";
import ActivateMemberCardDialog from "./ActivateMemberCardDialog";

type Member = {
  id: string;
  tai_khoan_id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  loai_thanh_vien: string | null;
  tinh_thanh_dang_song: string | null;
  trang_thai: boolean;
  ngay_tao: string;
  so_luong_the: number;
};

type Pagination = {
  trang: number;
  moiTrang: number;
  tong: number;
  tongTrang: number;
};

type StatusFilter = "all" | "active" | "inactive";

type CardTemplate = {
  id: string;
  ma_the: string;
  ten_the: string;
  mo_ta: string | null;
  anh_the: string | null;
  anh_bia: string | null;
  slug: string;
  gia_niem_yet: string;
  gia_ban: string;
  thu_tu_hien_thi: number | null;
  noi_dung_chi_tiet: string | null;
};

type PhoneCheckResult = {
  code: string;
  message: string;
  coTheTiepTuc: boolean;
  thanhVien?: {
    id: string;
    ho_ten: string;
    so_dien_thoai: string;
    nhan_vien_phu_trach_id: string | null;
    nguoi_phu_trach?: {
      id: string;
      ho_ten: string;
      so_dien_thoai: string | null;
    } | null;
  };
};

const PAGE_SIZE = 20;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const initialPagination: Pagination = {
  trang: 1,
  moiTrang: PAGE_SIZE,
  tong: 0,
  tongTrang: 0,
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export default function StaffMemberManager() {
  const [members, setMembers] = useState<Member[]>([]);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const [pagination, setPagination] = useState<Pagination>(initialPagination);

  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [activationOpen, setActivationOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [checkedPhone, setCheckedPhone] = useState("");
  const [phoneResult, setPhoneResult] = useState<PhoneCheckResult | null>(null);
  const [checkingPhone, setCheckingPhone] = useState(false);

  const [templates, setTemplates] = useState<CardTemplate[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [templatesLoaded, setTemplatesLoaded] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  const [proofImage, setProofImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [note, setNote] = useState("");

  const [activating, setActivating] = useState(false);
  const [activationError, setActivationError] = useState("");

  const membersRequestId = useRef(0);
  const templatesRequestRef = useRef(false);

  const selectedTemplate =
    templates.find((item) => item.id === selectedTemplateId) ?? null;

  const loadMembers = useCallback(
    async (page: number, searchKeyword: string, statusFilter: StatusFilter) => {
      const requestId = ++membersRequestId.current;

      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          trang: String(page),
          moiTrang: String(PAGE_SIZE),
        });

        if (searchKeyword.trim()) {
          params.set("tuKhoa", searchKeyword.trim());
        }

        if (statusFilter === "active") {
          params.set("trangThai", "true");
        } else if (statusFilter === "inactive") {
          params.set("trangThai", "false");
        }

        const response = await fetch(
          `/api/nhan-vien/thanh-vien?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          },
        );

        const payload = await response.json();

        if (!response.ok || payload.success === false) {
          throw new Error(
            payload.message || "Không thể tải danh sách thành viên.",
          );
        }

        const rows = payload.data;

        if (!Array.isArray(rows)) {
          throw new Error("Dữ liệu danh sách thành viên không hợp lệ.");
        }

        const pageInfo = payload.phanTrang;

        if (requestId !== membersRequestId.current) {
          return;
        }

        setMembers(rows);

        setPagination(
          pageInfo ?? {
            trang: page,
            moiTrang: PAGE_SIZE,
            tong: rows.length,
            tongTrang: rows.length > 0 ? 1 : 0,
          },
        );

        setHasLoaded(true);
      } catch (err) {
        if (requestId !== membersRequestId.current) {
          return;
        }

        setMembers([]);
        setError(getErrorMessage(err, "Đã xảy ra lỗi khi tải dữ liệu."));
        setHasLoaded(true);
      } finally {
        if (requestId === membersRequestId.current) {
          setLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadMembers(1, "", "all");
    }, 0);

    return () => {
      window.clearTimeout(timer);
      membersRequestId.current += 1;
    };
  }, [loadMembers]);

  const loadTemplates = useCallback(async () => {
    if (templatesLoaded || templatesRequestRef.current) return;

    templatesRequestRef.current = true;
    setLoadingTemplates(true);
    setActivationError("");

    try {
      const response = await fetch("/api/nhan-vien/mau-the", {
        method: "GET",
        cache: "no-store",
      });

      const payload = await response.json();

      if (!response.ok || payload.success === false) {
        throw new Error(payload.message || "Không thể tải danh sách mẫu thẻ.");
      }

      const result = payload.data ?? payload;
      const rows = Array.isArray(result)
        ? result
        : (result.mauThe ?? result.duLieu ?? []);

      if (!Array.isArray(rows)) {
        throw new Error("Dữ liệu mẫu thẻ không hợp lệ.");
      }

      setTemplates(rows);
      setTemplatesLoaded(true);
    } catch (err) {
      setActivationError(
        getErrorMessage(err, "Không thể tải danh sách mẫu thẻ."),
      );
    } finally {
      templatesRequestRef.current = false;
      setLoadingTemplates(false);
    }
  }, [templatesLoaded]);

  function clearPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl("");
    setProofImage(null);
  }

  function resetActivationForm() {
    clearPreview();
    setPhone("");
    setCheckedPhone("");
    setPhoneResult(null);
    setSelectedTemplateId("");
    setNote("");
    setActivationError("");
  }

  function openActivationDialog() {
    resetActivationForm();
    setActivationOpen(true);
    void loadTemplates();
  }

  function closeActivationDialog() {
    if (activating) return;

    resetActivationForm();
    setActivationOpen(false);
  }

  function handlePhoneChange(value: string) {
    setPhone(value.replace(/\D/g, "").slice(0, 10));
    setCheckedPhone("");
    setPhoneResult(null);
    setActivationError("");
  }

  async function checkPhone() {
    const normalizedPhone = phone.trim();

    if (!/^0[35789]\d{8}$/.test(normalizedPhone)) {
      setActivationError("Vui lòng nhập số điện thoại hợp lệ gồm 10 chữ số.");
      return;
    }

    setCheckingPhone(true);
    setActivationError("");
    setPhoneResult(null);
    setCheckedPhone("");

    try {
      const response = await fetch(
        "/api/nhan-vien/thanh-vien/kiem-tra-so-dien-thoai",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            soDienThoai: normalizedPhone,
          }),
        },
      );

      const payload = await response.json();

      if (!response.ok || payload.success === false) {
        throw new Error(payload.message || "Không thể kiểm tra số điện thoại.");
      }

      const result = payload.data ?? payload;

      setPhoneResult(result);
      setCheckedPhone(normalizedPhone);
    } catch (err) {
      setActivationError(
        getErrorMessage(err, "Không thể kiểm tra số điện thoại."),
      );
    } finally {
      setCheckingPhone(false);
    }
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    setActivationError("");

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setActivationError("Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setActivationError("Ảnh minh chứng không được vượt quá 5 MB.");
      event.target.value = "";
      return;
    }

    clearPreview();

    setProofImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function activateCard() {
    if (activating) return;

    if (!phoneResult?.coTheTiepTuc || checkedPhone !== phone) {
      setActivationError("Vui lòng kiểm tra số điện thoại trước khi tiếp tục.");
      return;
    }

    if (!selectedTemplateId) {
      setActivationError("Vui lòng chọn mẫu thẻ cần kích hoạt.");
      return;
    }

    if (!proofImage) {
      setActivationError("Vui lòng tải ảnh minh chứng kích hoạt.");
      return;
    }

    if (note.trim().length > 2000) {
      setActivationError("Ghi chú không được vượt quá 2.000 ký tự.");
      return;
    }

    setActivating(true);
    setActivationError("");

    try {
      const formData = new FormData();

      formData.append("soDienThoai", phone);
      formData.append("mauTheId", selectedTemplateId);
      formData.append("anhMinhChung", proofImage);

      if (note.trim()) {
        formData.append("ghiChu", note.trim());
      }

      const response = await fetch("/api/nhan-vien/thanh-vien/kich-hoat-the", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();

      if (!response.ok || payload.success === false) {
        throw new Error(payload.message || "Kích hoạt thẻ không thành công.");
      }

      const result = payload.data ?? payload;
      const cardName = result.tenThe ?? selectedTemplate?.ten_the ?? "";

      setSuccessMessage(
        `Đã kích hoạt thành công thẻ "${cardName}" cho ${
          phoneResult.thanhVien?.ho_ten ?? phone
        }.`,
      );

      setActivationOpen(false);
      resetActivationForm();

      await loadMembers(1, keyword.trim(), status);
    } catch (err) {
      setActivationError(
        getErrorMessage(err, "Kích hoạt thẻ không thành công."),
      );
    } finally {
      setActivating(false);
    }
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    void loadMembers(1, keyword.trim(), status);
  }

  function handleStatusChange(value: StatusFilter) {
    setStatus(value);

    void loadMembers(1, keyword.trim(), value);
  }

  function handleRefresh() {
    void loadMembers(pagination.trang, keyword.trim(), status);
  }

  function handlePageChange(page: number) {
    void loadMembers(page, keyword.trim(), status);
  }

  return (
    <div className="space-y-5">
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-text-secondary">
            Tổng khách hàng phụ trách
          </p>

          <p className="mt-3 text-2xl font-bold text-text-primary">
            {!hasLoaded || loading
              ? "—"
              : pagination.tong.toLocaleString("vi-VN")}
          </p>

          <p className="mt-1 text-xs text-text-muted">
            Theo điều kiện tìm kiếm hiện tại
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-text-secondary">Đang hoạt động</p>

          <p className="mt-3 text-2xl font-bold text-success">
            {status === "active" && hasLoaded && !loading
              ? pagination.tong.toLocaleString("vi-VN")
              : "—"}
          </p>

          <p className="mt-1 text-xs text-text-muted">
            Sử dụng bộ lọc trạng thái để xem
          </p>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-primary/20 bg-primary-soft p-5">
          <div>
            <p className="text-sm font-semibold text-primary">
              Kích hoạt thẻ thành viên
            </p>

            <p className="mt-1 text-xs leading-5 text-text-secondary">
              Kiểm tra khách hàng, chọn mẫu thẻ và tải ảnh minh chứng.
            </p>
          </div>

          <button
            type="button"
            onClick={openActivationDialog}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            <span className="text-lg">＋</span>
            Kích hoạt thẻ
          </button>
        </div>
      </section>

      {successMessage && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-success/20 bg-success-light px-4 py-3 text-sm text-success">
          <p>{successMessage}</p>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="font-bold"
            aria-label="Đóng thông báo"
          >
            ×
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <MemberSearch
          keyword={keyword}
          status={status}
          loading={loading}
          hasLoaded={hasLoaded}
          onKeywordChange={setKeyword}
          onSearch={handleSearch}
          onStatusChange={handleStatusChange}
          onRefresh={handleRefresh}
        />

        <MemberTable
          members={members}
          loading={loading}
          hasLoaded={hasLoaded}
          error={error}
          onActivate={openActivationDialog}
        />

        <MemberPagination
          pagination={pagination}
          loading={loading}
          hasLoaded={hasLoaded}
          onPageChange={handlePageChange}
        />
      </section>

      <ActivateMemberCardDialog
        open={activationOpen}
        phone={phone}
        checkedPhone={checkedPhone}
        phoneResult={phoneResult}
        checkingPhone={checkingPhone}
        templates={templates}
        loadingTemplates={loadingTemplates}
        selectedTemplateId={selectedTemplateId}
        selectedTemplate={selectedTemplate}
        proofImage={proofImage}
        previewUrl={previewUrl}
        note={note}
        activating={activating}
        activationError={activationError}
        onClose={closeActivationDialog}
        onPhoneChange={handlePhoneChange}
        onCheckPhone={checkPhone}
        onTemplateChange={setSelectedTemplateId}
        onImageChange={handleImageChange}
        onNoteChange={setNote}
        onActivate={activateCard}
      />
    </div>
  );
}
