"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import AdminPageHeader from "@/app/quan-tri/(protected)/components/common/AdminPageHeader";

import ProductForm from "./ProductForm";
import ProductImages from "./ProductImages";
import ProductStatusBadge from "./ProductStatusBadge";

import type {
  AdminProduct,
  ProductImageValues,
  ProductSubmitValues,
} from "./product-types";
import { formatCurrency, formatDate } from "./product-utils";

type Props = {
  id: string;
};

type ApiResponse = {
  success: boolean;
  data?: AdminProduct;
  message?: string;
};

type UpdateResponse = {
  success: boolean;
  message?: string;
};

export default function ProductDetail({ id }: Props) {
  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const savingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadDetail() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/quan-tri/san-pham/${id}`, {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
          signal: controller.signal,
        });

        const result = (await response.json()) as ApiResponse;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không thể tải thông tin sản phẩm.",
          );
        }

        if (!active) return;

        setProduct(result.data);
      } catch (err) {
        if (!active || controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải thông tin sản phẩm.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDetail();

    return () => {
      active = false;
      controller.abort();
    };
  }, [id, reloadKey]);

  const handleUpdate = useCallback(
    async (values: ProductSubmitValues) => {
      if (savingRef.current) return;

      savingRef.current = true;
      setSaving(true);
      setError("");
      setMessage("");

      try {
        const response = await fetch(`/api/quan-tri/san-pham/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "same-origin",
          cache: "no-store",
          body: JSON.stringify(values),
        });

        const result = (await response.json()) as UpdateResponse;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Không thể cập nhật thông tin sản phẩm.",
          );
        }

        setMessage("Cập nhật thông tin sản phẩm thành công.");
        setReloadKey((current) => current + 1);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi cập nhật sản phẩm.",
        );
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [id],
  );

  const handleImagesUpdated = useCallback((images: ProductImageValues) => {
    setProduct((current) => {
      if (!current) return current;

      return {
        ...current,
        anh_san_pham: images.anh_san_pham,
        anh_phu: images.anh_phu,
      };
    });

    setMessage("Cập nhật hình ảnh sản phẩm thành công.");
    setError("");
  }, []);

  const handleStatusChange = useCallback(async () => {
    if (!product || savingRef.current) return;

    savingRef.current = true;
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/quan-tri/san-pham/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          trang_thai: !product.trang_thai,
        }),
      });

      const result = (await response.json()) as UpdateResponse;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Không thể cập nhật trạng thái sản phẩm.",
        );
      }

      setProduct((current) =>
        current
          ? {
              ...current,
              trang_thai: !current.trang_thai,
            }
          : current,
      );

      setMessage("Cập nhật trạng thái sản phẩm thành công.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể cập nhật trạng thái sản phẩm.",
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [id, product]);

  const handleRetry = useCallback(() => {
    setError("");
    setMessage("");
    setReloadKey((current) => current + 1);
  }, []);

  if (loading && !product) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="text-sm text-slate-500">Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="space-y-5">
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleRetry}
            disabled={loading}
            className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-50"
          >
            Thử tải lại
          </button>

          <Link
            href="/quan-tri/san-pham"
            className="inline-flex rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Quay lại danh sách
          </Link>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={product.ten_san_pham}
        description="Thông tin chi tiết và quản lý hình ảnh sản phẩm."
        breadcrumb="Sản phẩm"
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {product.anh_san_pham ? (
                <img
                  src={product.anh_san_pham}
                  alt={product.ten_san_pham}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-400">Chưa có ảnh</span>
              )}
            </div>

            <div>
              <p className="font-semibold text-slate-900">
                {product.ten_san_pham}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {product.thuong_hieu || "Chưa có thương hiệu"}
              </p>

              <div className="mt-2">
                <ProductStatusBadge active={product.trang_thai} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleStatusChange()}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {product.trang_thai ? "Ngừng hoạt động" : "Kích hoạt"}
            </button>

            <Link
              href="/quan-tri/san-pham"
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Danh sách
            </Link>
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-400">Giá niêm yết</p>
            <p className="mt-1 font-semibold text-slate-900">
              {formatCurrency(product.gia_niem_yet)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Ngày tạo</p>
            <p className="mt-1 text-sm font-medium text-slate-700">
              {formatDate(product.ngay_tao)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Cập nhật gần nhất</p>
            <p className="mt-1 text-sm font-medium text-slate-700">
              {formatDate(product.ngay_cap_nhat)}
            </p>
          </div>
        </div>
      </section>

      {loading && (
        <div
          role="status"
          className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700"
        >
          Đang đồng bộ thông tin mới...
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={handleRetry}
            disabled={loading}
            className="shrink-0 font-semibold underline underline-offset-2 disabled:opacity-50"
          >
            Tải lại dữ liệu
          </button>
        </div>
      )}

      <ProductForm
        key={product.id}
        initialValue={product}
        submitLabel="Lưu thông tin sản phẩm"
        loading={saving || loading}
        onSubmit={handleUpdate}
      />

      <ProductImages
        key={`images-${product.id}`}
        productId={product.id}
        productSlug={product.slug}
        initialMainImage={product.anh_san_pham}
        initialAdditionalImages={product.anh_phu ?? []}
        onUpdated={handleImagesUpdated}
      />
    </div>
  );
}
