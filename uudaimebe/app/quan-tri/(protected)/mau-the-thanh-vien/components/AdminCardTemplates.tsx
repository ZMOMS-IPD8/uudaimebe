"use client";

import Link from "next/link";

import CardTemplateFilters from "./CardTemplateFilters";
import CardTemplateTable from "./CardTemplateTable";
import { useAdminCardTemplates } from "./useAdminCardTemplates";

export default function AdminCardTemplates() {
  const {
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
  } = useAdminCardTemplates();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Cộng Đồng Bầu / Quản lý
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Mẫu thẻ thành viên
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Quản lý thông tin, hình ảnh và sản phẩm thuộc các mẫu thẻ thành
            viên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            >
              <path d="M20 7v5h-5" />
              <path d="M4 17v-5h5" />
              <path d="M5.6 9a7 7 0 0 1 11.8-2L20 12M4 12l2.6 5a7 7 0 0 0 11.8-2" />
            </svg>
            Làm mới
          </button>

          <Link
            href="/quan-tri/mau-the-thanh-vien/tao-moi"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Tạo mẫu thẻ
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Tổng số mẫu thẻ</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {loading ? "—" : data.total.toLocaleString("vi-VN")}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Đang hiển thị</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {loading ? "—" : data.rows.length.toLocaleString("vi-VN")}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Số trang</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {loading ? "—" : data.totalPages.toLocaleString("vi-VN")}
          </p>
        </div>
      </div>

      <CardTemplateFilters
        search={search}
        status={status}
        onSearchChange={handleSearch}
        onStatusChange={handleStatusChange}
      />

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="font-semibold text-red-800">
                Không thể tải dữ liệu
              </p>
              <p className="mt-1 text-sm text-red-700">{error}</p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              className="h-9 rounded-lg border border-red-200 bg-white px-4 text-sm font-medium text-red-700 hover:bg-red-100"
            >
              Thử lại
            </button>
          </div>
        </div>
      ) : (
        <CardTemplateTable
          rows={data.rows}
          loading={loading}
          page={page}
          totalPages={data.totalPages}
          total={data.total}
          limit={limit}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
        />
      )}
    </div>
  );
}
