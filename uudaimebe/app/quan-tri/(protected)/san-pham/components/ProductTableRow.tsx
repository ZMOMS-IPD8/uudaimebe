"use client";

import Link from "next/link";

import type { AdminProduct } from "./product-types";
import ProductStatusBadge from "./ProductStatusBadge";
import { formatCurrency, formatDate } from "./product-utils";

type Props = {
  product: AdminProduct;
};

export default function ProductTableRow({ product }: Props) {
  return (
    <tr className="border-b border-slate-100 transition hover:bg-slate-50/80">
      <td className="px-4 py-3">
        <div className="flex min-w-64 items-center gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            {product.anh_san_pham ? (
              <img
                src={product.anh_san_pham}
                alt={product.ten_san_pham}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-xs font-semibold text-slate-400">
                Zmoms
              </span>
            )}
          </div>

          <div className="min-w-0">
            <p className="font-medium text-slate-800">{product.ten_san_pham}</p>

            <p className="mt-1 line-clamp-1 text-xs text-slate-500">
              {product.thuong_hieu || "Chưa có thương hiệu"}
            </p>

            <p className="mt-1 line-clamp-1 text-xs text-slate-400">
              {product.slug}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3 text-right">
        <p className="font-semibold text-slate-800">
          {formatCurrency(product.gia_niem_yet)}
        </p>
        {product.don_vi_tinh && (
          <p className="mt-1 text-xs text-slate-400">/ {product.don_vi_tinh}</p>
        )}
      </td>

      <td className="px-4 py-3 text-center">
        <ProductStatusBadge active={product.trang_thai} />
      </td>

      <td className="px-4 py-3 text-sm text-slate-500">
        {formatDate(product.ngay_tao)}
      </td>

      <td className="px-4 py-3 text-center">
        <Link
          href={`/quan-tri/san-pham/${product.id}`}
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
  );
}
