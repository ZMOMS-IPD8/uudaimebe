"use client";

import AdminPageHeader from "../../components/common/AdminPageHeader";
import AdminDataTable from "../../components/common/AdminDataTable";
import AdminPagination from "../../components/common/AdminPagination";

import MemberFilters from "./MemberFilters";
import MemberTableRow from "./MemberTableRow";
import { useAdminMembers } from "./useAdminMembers";

const MEMBER_COLUMNS = [
  { key: "member", label: "Thành viên" },
  { key: "phone", label: "Số điện thoại" },
  { key: "type", label: "Phân loại" },
  { key: "status", label: "Trạng thái" },
  { key: "staff", label: "Nhân viên phụ trách" },
  { key: "created", label: "Ngày tham gia" },
  { key: "action", label: "Thao tác", align: "right" as const },
];

export default function AdminMembers() {
  const {
    searchInput,
    typeInput,
    statusInput,
    setSearchInput,
    setTypeInput,
    setStatusInput,
    data,
    loading,
    error,
    total,
    handleSearch,
    handleReset,
    handlePageChange,
    handleLimitChange,
    handleRefresh,
  } = useAdminMembers();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quản lý thành viên"
        description="Tra cứu, theo dõi và quản lý hồ sơ thành viên Cộng Đồng Bầu."
      />

      <MemberFilters
        search={searchInput}
        type={typeInput}
        status={statusInput}
        loading={loading}
        onSearchChange={setSearchInput}
        onTypeChange={setTypeInput}
        onStatusChange={setStatusInput}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3">
          <p className="text-sm text-rose-700">{error}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="text-sm font-semibold text-rose-700 underline"
          >
            Thử lại
          </button>
        </div>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#172B4D]">
              Danh sách thành viên
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {loading && !data
                ? "Đang tải dữ liệu..."
                : `${total.toLocaleString("vi-VN")} thành viên`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M5.6 9a7 7 0 0 1 12-2L20 12M4 12l2.4 5a7 7 0 0 0 12-2" />
            </svg>
            Làm mới
          </button>
        </div>

        {loading && (!data || data.rows.length === 0) ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="animate-pulse space-y-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-12 rounded-lg bg-slate-100" />
              ))}
            </div>
          </div>
        ) : (
          <AdminDataTable
            columns={MEMBER_COLUMNS}
            minWidth="1050px"
            loading={loading}
            empty={(data?.rows.length ?? 0) === 0}
            emptyTitle="Không tìm thấy thành viên"
            emptyDescription="Thử thay đổi từ khóa hoặc điều kiện lọc."
          >
            {(data?.rows ?? []).map((member) => (
              <MemberTableRow key={member.id} member={member} />
            ))}
          </AdminDataTable>
        )}

        {data && (
          <AdminPagination
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            limit={data.limit}
            itemLabel="thành viên"
            onPageChange={handlePageChange}
            onLimitChange={handleLimitChange}
          />
        )}
      </section>
    </div>
  );
}
