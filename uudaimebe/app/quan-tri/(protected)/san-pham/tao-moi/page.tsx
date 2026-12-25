"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import AdminPageHeader from "../../components/common/AdminPageHeader";
import ProductForm from "../components/ProductForm";

import type { ProductSubmitValues } from "../components/product-types";

type CreateResponse = {
  success: boolean;
  data?: {
    id: string;
  };
  message?: string;
};

export default function CreateProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(values: ProductSubmitValues) {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/quan-tri/san-pham", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify(values),
      });

      const result = (await response.json()) as CreateResponse;

      if (!response.ok || !result.success || !result.data?.id) {
        throw new Error(result.message || "Không thể tạo sản phẩm.");
      }

      router.push(`/quan-tri/san-pham/${result.data.id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi tạo sản phẩm.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Thêm sản phẩm"
        description="Thiết lập thông tin, giá niêm yết và hình ảnh cho sản phẩm mới."
        breadcrumb="Sản phẩm / Thêm mới"
      />

      <ProductForm
        submitLabel="Tạo sản phẩm"
        loading={loading}
        error={error}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
