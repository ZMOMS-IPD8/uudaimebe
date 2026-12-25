"use client";

import AdminPageHeader from "../../components/common/AdminPageHeader";
import AdminDataTable from "../../components/common/AdminDataTable";
import AdminPagination from "../../components/common/AdminPagination";
import AdminStatusBadge from "../../components/common/AdminStatusBadge";

import CancelMemberCardDialog from "./CancelMemberCardDialog";
import MemberCardDetail from "./MemberCardDetail";
import MemberCardFilters from "./MemberCardFilters";

import {
  formatDate,
  getMemberCardStatusLabel,
  getMemberCardStatusStyle,
} from "./member-card-utils";
import { useAdminMemberCards } from "./useAdminMemberCards";

const MEMBER_CARD_COLUMNS = [
  { key: "card", label: "Thẻ thành viên" },
  { key: "member", label: "Thành viên" },
  { key: "status", label: "Trạng thái" },
  { key: "activatedBy", label: "Người kích hoạt" },
  { key: "created", label: "Ngày tạo" },
  { key: "action", label: "Thao tác", align: "right" as const },
];

export default function AdminMemberCards() {
  const {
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
  } = useAdminMemberCards();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Thẻ thành viên"
        description="Quản lý danh sách thẻ, theo dõi trạng thái kích hoạt và kiểm soát việc hủy thẻ thành viên Cộng Đồng Bầu."
        breadcrumb="Thẻ thành viên"
      />

      <MemberCardFilters
        search={searchInput}
        phone={phoneInput}
        status={statusInput}
        templateId={templateInput}
        activatedFrom={activatedFromInput}
        activatedTo={activatedToInput}
        templates={templates}
        onSearchChange={setSearchInput}
        onPhoneChange={setPhoneInput}
        onStatusChange={setStatusInput}
        onTemplateChange={setTemplateInput}
        onActivatedFromChange={setActivatedFromInput}
        onActivatedToChange={setActivatedToInput}
        onSearch={handleSearch}
        onReset={handleReset}
        loading={loading}
      />

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-rose-700">{error}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="shrink-0 text-sm font-semibold text-rose-700 underline"
          >
            Thử lại
          </button>
        </div>
      )}

      {actionError && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
          <p className="text-sm text-rose-700">{actionError}</p>
          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="Đóng thông báo"
            className="text-rose-500"
          >
            ×
          </button>
        </div>
      )}

      {actionMessage && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
          <p className="text-sm text-emerald-700">{actionMessage}</p>
          <button
            type="button"
            onClick={() => setActionMessage("")}
            aria-label="Đóng thông báo"
            className="text-emerald-600"
          >
            ×
          </button>
        </div>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#172B4D]">
              Danh sách thẻ thành viên
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Chọn một thẻ để xem thông tin và thực hiện thao tác quản lý.
            </p>
          </div>

          {listData && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-slate-500">
                {listData.total.toLocaleString("vi-VN")} thẻ
              </span>

              <span className="hidden h-4 w-px bg-slate-200 sm:block" />

              <span className="text-xs font-medium text-slate-500">
                Trang {listData.page} / {Math.max(listData.totalPages, 1)}
              </span>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-[#D7407A] hover:text-[#D7407A] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                >
                  <path
                    d="M20 7v5h-5M4 17v-5h5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Làm mới
              </button>
            </div>
          )}
        </div>

        {loading && (!listData || listData.rows.length === 0) ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="animate-pulse space-y-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-12 rounded-lg bg-slate-100" />
              ))}
            </div>
          </div>
        ) : (
          <AdminDataTable
            columns={MEMBER_CARD_COLUMNS}
            minWidth="950px"
            loading={loading}
            empty={(listData?.rows.length ?? 0) === 0}
            emptyTitle="Không tìm thấy thẻ thành viên"
            emptyDescription="Thử thay đổi từ khóa hoặc điều kiện lọc."
          >
            {(listData?.rows ?? []).map((card) => (
              <tr
                key={card.id}
                className={`transition hover:bg-slate-50 ${
                  selectedCard?.id === card.id ? "bg-pink-50/50" : ""
                }`}
              >
                <td className="px-5 py-4">
                  <p className="text-sm font-bold text-[#172B4D]">
                    {card.ten_mau_the_luu || card.ten_the || "Chưa có tên thẻ"}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <p className="text-sm font-semibold text-slate-700">
                    {card.ho_ten}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {card.so_dien_thoai || "Chưa có số điện thoại"}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <AdminStatusBadge
                    label={getMemberCardStatusLabel(card.trang_thai)}
                    className={getMemberCardStatusStyle(card.trang_thai)}
                  />
                </td>

                <td className="px-5 py-4">
                  <p className="text-sm text-slate-600">
                    {card.ten_nguoi_kich_hoat || "—"}
                  </p>
                </td>

                <td className="px-5 py-4 text-sm text-slate-500">
                  {formatDate(card.ngay_tao)}
                </td>

                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleView(card)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#D7407A] hover:text-[#D7407A]"
                  >
                    Chi tiết
                  </button>
                </td>
              </tr>
            ))}
          </AdminDataTable>
        )}

        {listData && (
          <AdminPagination
            page={listData.page}
            totalPages={listData.totalPages}
            total={listData.total}
            limit={listData.limit}
            itemLabel="thẻ"
            onPageChange={handlePageChange}
            onLimitChange={handleLimitChange}
          />
        )}
      </section>

      {selectedCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-[2px] sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseDetail();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Chi tiết thẻ thành viên"
            className="my-auto w-full max-w-2xl"
          >
            {detailLoading ? (
              <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
                <div className="h-5 w-44 rounded bg-slate-100" />
                <div className="mt-6 h-28 rounded-xl bg-slate-100" />
                <div className="mt-6 space-y-4">
                  <div className="h-4 w-full rounded bg-slate-100" />
                  <div className="h-4 w-3/4 rounded bg-slate-100" />
                  <div className="h-4 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
            ) : (
              <MemberCardDetail
                card={selectedCard}
                loading={cancelLoading}
                onCancel={() => setCancelDialogOpen(true)}
                onClose={handleCloseDetail}
              />
            )}
          </div>
        </div>
      )}

      <CancelMemberCardDialog
        open={cancelDialogOpen}
        loading={cancelLoading}
        cardName={
          selectedCard?.ten_mau_the_luu ||
          selectedCard?.ten_the ||
          "thẻ thành viên"
        }
        onClose={() => {
          if (!cancelLoading) setCancelDialogOpen(false);
        }}
        onConfirm={handleCancel}
      />
    </div>
  );
}
