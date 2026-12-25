"use client";

import { useAdminDeliveryOrders } from "./useAdminDeliveryOrders";
import DeliveryOrderDetailDialog from "./DeliveryOrderDetailDialog";
import DeliveryOrderFilters from "./DeliveryOrderFilters";
import DeliveryOrderStats from "./DeliveryOrderStats";
import DeliveryOrderTable from "./DeliveryOrderTable";
import ShippingUpdateDialog from "./ShippingUpdateDialog";

import AdminPageHeader from "@/app/quan-tri/(protected)/components/common/AdminPageHeader";
import AdminPagination from "@/app/quan-tri/(protected)/components/common/AdminPagination";

export default function AdminDeliveryOrders() {
  const manager = useAdminDeliveryOrders();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quản lý đơn giao hàng"
        description="Theo dõi thông tin đơn hàng, người nhận và tình trạng vận chuyển."
      />

      <DeliveryOrderStats orders={manager.orders} loading={manager.loading} />

      <DeliveryOrderFilters
        filters={manager.inputFilters}
        onChange={manager.updateInputFilter}
        onSearch={manager.handleSearch}
        onReset={manager.handleReset}
        loading={manager.loading}
      />

      {manager.error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{manager.error}</span>
          <button
            type="button"
            onClick={manager.refresh}
            className="font-semibold underline"
          >
            Thử lại
          </button>
        </div>
      )}

      {manager.actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {manager.actionError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#172B4D]">
            Danh sách đơn hàng
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {manager.data.total} đơn hàng được tìm thấy
          </p>
        </div>

        <button
          type="button"
          onClick={manager.refresh}
          disabled={manager.refreshing}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-[#D7407A] hover:text-[#D7407A] disabled:opacity-50"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-4 w-4 ${manager.refreshing ? "animate-spin" : ""}`}
          >
            <path d="M20 7v5h-5M4 17v-5h5" />
            <path d="M5.6 9a7 7 0 0 1 11.7-2L20 12M4 12l2.7 5a7 7 0 0 0 11.7-2" />
          </svg>
          Làm mới
        </button>
      </div>

      <DeliveryOrderTable orders={manager.orders} loading={manager.loading} />

      <AdminPagination
        page={manager.data.page}
        totalPages={manager.data.totalPages}
        total={manager.data.total}
        limit={manager.data.limit}
        itemLabel="đơn hàng"
        onPageChange={manager.handlePageChange}
        onLimitChange={manager.handleLimitChange}
      />

      <DeliveryOrderDetailDialog
        order={manager.selectedOrder}
        onClose={manager.handleCloseDetail}
      />

      <ShippingUpdateDialog
        order={manager.shippingOrder}
        saving={manager.saving}
        error={manager.actionError}
        onClose={manager.handleCloseShipping}
        onSubmit={manager.handleUpdateShipping}
      />
    </div>
  );
}
