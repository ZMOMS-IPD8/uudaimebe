"use client";

import AdminDataTable from "../../components/common/AdminDataTable";
import AdminPagination from "../../components/common/AdminPagination";

import type { AdminProduct } from "./product-types";
import ProductTableRow from "./ProductTableRow";

type Props = {
  rows: AdminProduct[];
  loading: boolean;
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
};

export default function ProductTable({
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
        emptyTitle="Chưa có sản phẩm"
        emptyDescription="Hãy tạo sản phẩm đầu tiên để bắt đầu quản lý danh mục."
        minWidth="950px"
        columns={[
          { key: "product", label: "Sản phẩm" },
          { key: "price", label: "Giá niêm yết", align: "right" },
          { key: "status", label: "Trạng thái", align: "center" },
          { key: "created", label: "Ngày tạo" },
          { key: "action", label: "Thao tác", align: "center" },
        ]}
      >
        {rows.map((product) => (
          <ProductTableRow key={product.id} product={product} />
        ))}
      </AdminDataTable>

      {!loading && total > 0 && (
        <AdminPagination
          page={page}
          totalPages={totalPages}
          total={total}
          limit={limit}
          itemLabel="sản phẩm"
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
        />
      )}
    </div>
  );
}
