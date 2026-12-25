"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import AdminPageHeader from "../../components/common/AdminPageHeader";
import CardTemplateForm from "../[id]/components/CardTemplateForm";

type CreateResponse = {
  success: boolean;
  data?: {
    id: string;
  };
  message?: string;
};

export default function CreateCardTemplatePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(values: {
    ten_the: string;
    slug: string;
    mo_ta: string | null;
    noi_dung_chi_tiet: string | null;
    gia_niem_yet: number;
    gia_ban: number;
    trang_thai: boolean;
    thu_tu_hien_thi: number | null;
  }) {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/quan-tri/mau-the-thanh-vien", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(values),
      });

      const result = (await response.json()) as CreateResponse;

      if (!response.ok || !result.success || !result.data?.id) {
        throw new Error(result.message || "Không thể tạo mẫu thẻ.");
      }

      router.push(`/quan-tri/mau-the-thanh-vien/${result.data.id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi tạo mẫu thẻ.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Tạo mẫu thẻ thành viên"
        description="Thiết lập thông tin, nội dung và giá bán cho mẫu thẻ mới."
        breadcrumb="Mẫu thẻ thành viên / Tạo mới"
      />

      <CardTemplateForm
        submitLabel="Tạo mẫu thẻ"
        loading={loading}
        error={error}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
