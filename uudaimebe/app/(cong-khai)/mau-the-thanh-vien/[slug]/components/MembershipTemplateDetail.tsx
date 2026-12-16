"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import type {
  MembershipTemplateDetail as MembershipTemplateDetailType,
  MembershipTemplateDetailResponse,
} from "../../types/membershipTemplate.types";

import MembershipTemplateDetailView from "./MembershipTemplateDetailView";

interface DetailState {
  slug: string;
  requestKey: number;
  template: MembershipTemplateDetailType | null;
  error: string;
}

export default function MembershipTemplateDetail() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [retryKey, setRetryKey] = useState(0);

  const [detailState, setDetailState] = useState<DetailState>({
    slug: "",
    requestKey: -1,
    template: null,
    error: "",
  });

  useEffect(() => {
    if (!slug) return;

    const controller = new AbortController();

    fetch(`/api/cong-khai/mau-the-thanh-vien/${encodeURIComponent(slug)}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        let result: MembershipTemplateDetailResponse;

        try {
          result = (await response.json()) as MembershipTemplateDetailResponse;
        } catch {
          throw new Error("Máy chủ trả về dữ liệu không hợp lệ.");
        }

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không tìm thấy thông tin mẫu thẻ.",
          );
        }

        return result.data;
      })
      .then((template) => {
        if (controller.signal.aborted) return;

        setDetailState({
          slug,
          requestKey: retryKey,
          template,
          error: "",
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        console.error("[MEMBERSHIP TEMPLATE DETAIL]", error);

        setDetailState({
          slug,
          requestKey: retryKey,
          template: null,
          error:
            error instanceof Error
              ? error.message
              : "Đã xảy ra lỗi khi tải thông tin mẫu thẻ.",
        });
      });

    return () => {
      controller.abort();
    };
  }, [slug, retryKey]);

  const isCurrentRequest =
    detailState.slug === slug && detailState.requestKey === retryKey;

  const handleRetry = () => {
    setRetryKey((current) => current + 1);
  };

  if (!isCurrentRequest) {
    return <MembershipTemplateDetailView status="loading" />;
  }

  if (detailState.error || !detailState.template) {
    return (
      <MembershipTemplateDetailView
        status="error"
        error={
          detailState.error ||
          "Mẫu thẻ này không tồn tại hoặc đã ngừng hiển thị."
        }
        onRetry={handleRetry}
      />
    );
  }

  return (
    <MembershipTemplateDetailView
      status="success"
      template={detailState.template}
    />
  );
}
