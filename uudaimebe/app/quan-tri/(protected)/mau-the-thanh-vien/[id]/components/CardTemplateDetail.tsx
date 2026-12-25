"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import AdminPageHeader from "../../../components/common/AdminPageHeader";

import CardTemplateForm from "./CardTemplateForm";
import CardTemplateImages from "./CardTemplateImages";
import CardTemplateProducts from "./CardTemplateProducts";

import type { AdminCardTemplate } from "../../components/card-template-types";
import type {
  AdminTemplateProduct,
  TemplateDetailResponse,
} from "./card-template-detail-types";
import type { CardTemplateSubmitValues } from "./CardTemplateForm";

type Props = {
  id: string;
};

type ApiResponse = {
  success: boolean;
  data?: TemplateDetailResponse;
  message?: string;
};

type UpdateResponse = {
  success: boolean;
  message?: string;
};

export default function CardTemplateDetail({ id }: Props) {
  const [template, setTemplate] = useState<AdminCardTemplate | null>(null);
  const [products, setProducts] = useState<AdminTemplateProduct[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [reloadKey, setReloadKey] = useState(0);
  const [formRevision, setFormRevision] = useState(0);

  const savingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadDetail() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/quan-tri/mau-the-thanh-vien/${id}`, {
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
          throw new Error(result.message || "Không thể tải thông tin mẫu thẻ.");
        }

        if (!result.data.template) {
          throw new Error("Dữ liệu mẫu thẻ không hợp lệ.");
        }

        if (!active) return;

        setTemplate(result.data.template);
        setProducts(result.data.products ?? []);
        setFormRevision((current) => current + 1);
      } catch (err) {
        if (!active || controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải thông tin mẫu thẻ.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadDetail();

    return () => {
      active = false;
      controller.abort();
    };
  }, [id, reloadKey]);

  const handleUpdate = useCallback(
    async (values: CardTemplateSubmitValues) => {
      if (savingRef.current) return;

      savingRef.current = true;
      setSaving(true);
      setError("");
      setMessage("");

      try {
        const response = await fetch(`/api/quan-tri/mau-the-thanh-vien/${id}`, {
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
            result.message || "Không thể cập nhật thông tin mẫu thẻ.",
          );
        }

        setMessage("Cập nhật thông tin mẫu thẻ thành công.");
        setReloadKey((current) => current + 1);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi cập nhật mẫu thẻ.",
        );
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [id],
  );

  const handleImagesUpdated = useCallback(
    (images: { anh_the: string | null; anh_bia: string | null }) => {
      setTemplate((current) => {
        if (!current) return current;

        return {
          ...current,
          anh_the: images.anh_the,
          anh_bia: images.anh_bia,
        };
      });

      setMessage("Cập nhật hình ảnh mẫu thẻ thành công.");
      setError("");
    },
    [],
  );

  const handleProductsUpdated = useCallback(
    (nextProducts: AdminTemplateProduct[]) => {
      setProducts(nextProducts);
      setMessage("Cập nhật sản phẩm thuộc mẫu thẻ thành công.");
      setError("");
    },
    [],
  );

  const handleRetry = useCallback(() => {
    setError("");
    setMessage("");
    setReloadKey((current) => current + 1);
  }, []);

  if (loading && !template) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="text-sm text-slate-500">
          Đang tải thông tin mẫu thẻ...
        </div>
      </div>
    );
  }

  if (error && !template) {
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
            {loading ? "Đang tải..." : "Thử tải lại"}
          </button>

          <Link
            href="/quan-tri/mau-the-thanh-vien"
            className="inline-flex rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Quay lại danh sách
          </Link>
        </div>
      </div>
    );
  }

  if (!template) return null;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={template.ten_the}
        description="Thông tin chi tiết và cấu hình mẫu thẻ thành viên."
        breadcrumb="Mẫu thẻ thành viên"
      />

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

      <CardTemplateForm
        key={`${template.id}-${formRevision}`}
        initialValue={template}
        submitLabel="Lưu thông tin mẫu thẻ"
        loading={saving || loading}
        onSubmit={handleUpdate}
      />

      <CardTemplateImages
        key={`images-${template.id}`}
        templateId={template.id}
        templateSlug={template.slug}
        initialCardImage={template.anh_the}
        initialCoverImage={template.anh_bia}
        onUpdated={handleImagesUpdated}
      />

      <CardTemplateProducts
        key={`products-${template.id}-${reloadKey}`}
        templateId={template.id}
        initialProducts={products}
        onUpdated={handleProductsUpdated}
      />
    </div>
  );
}
