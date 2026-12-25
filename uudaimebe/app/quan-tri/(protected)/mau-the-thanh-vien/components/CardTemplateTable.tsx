"use client";

import Link from "next/link";

import AdminDataTable from "../../components/common/AdminDataTable";
import AdminPagination from "../../components/common/AdminPagination";

import type { AdminCardTemplate } from "./card-template-types";
import CardTemplateStatusBadge from "./CardTemplateStatusBadge";
import { formatCurrency, formatDate } from "./card-template-utils";

type Props = {
  rows: AdminCardTemplate[];
  loading: boolean;
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
};

export default function CardTemplateTable({
  rows,
  loading,
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange,
}: Props) {
  return (
    <div className="space-y-4">
      <AdminDataTable
        loading={loading}
        empty={rows.length === 0}
        emptyTitle="Chưa có mẫu thẻ thành viên"
        emptyDescription="Hãy tạo mẫu thẻ đầu tiên để bắt đầu quản lý."
        minWidth="900px"
        columns={[
          { key: "template", label: "Mẫu thẻ" },
          { key: "price", label: "Giá bán", align: "right" },
          { key: "status", label: "Trạng thái", align: "center" },
          { key: "created", label: "Ngày tạo" },
          { key: "action", label: "Thao tác", align: "center" },
        ]}
      >
        {rows.map((template) => (
          <tr
            key={template.id}
            className="border-b border-slate-100 transition hover:bg-slate-50/80"
          >
            <td className="px-4 py-3">
              <div className="flex min-w-64 items-center gap-3">
                <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                  {template.anh_the ? (
                    <img
                      src={template.anh_the}
                      alt={template.ten_the}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-slate-400">
                      CĐB
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-medium text-slate-800">
                    {template.ten_the}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                    {template.mo_ta || "Chưa có mô tả"}
                  </p>
                </div>
              </div>
            </td>

            <td className="px-4 py-3 text-right">
              <div className="font-semibold text-slate-800">
                {formatCurrency(template.gia_ban)}
              </div>

              {Number(template.gia_niem_yet) > Number(template.gia_ban) && (
                <div className="mt-1 text-xs text-slate-400 line-through">
                  {formatCurrency(template.gia_niem_yet)}
                </div>
              )}
            </td>

            <td className="px-4 py-3 text-center">
              <CardTemplateStatusBadge active={template.trang_thai} />
            </td>

            <td className="px-4 py-3 text-sm text-slate-500">
              {formatDate(template.ngay_tao)}
            </td>

            <td className="px-4 py-3 text-center">
              <Link
                href={`/quan-tri/mau-the-thanh-vien/${template.id}`}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4"
                >
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                Chi tiết
              </Link>
            </td>
          </tr>
        ))}
      </AdminDataTable>

      {!loading && total > 0 && (
        <AdminPagination
          page={page}
          totalPages={totalPages}
          total={total}
          limit={limit}
          itemLabel="mẫu thẻ"
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
        />
      )}
    </div>
  );
}
