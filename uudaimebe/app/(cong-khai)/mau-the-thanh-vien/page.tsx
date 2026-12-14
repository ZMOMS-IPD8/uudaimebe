"use client";

import { useEffect, useState } from "react";

import MembershipCardHero from "./components/MembershipCardHero";
import MembershipTemplateList from "./components/MembershipTemplateList";

import type {
  MembershipTemplate,
  MembershipTemplateResponse,
} from "./types/membershipTemplate.types";

export default function MembershipTemplatePage() {
  const [membershipTemplates, setMembershipTemplates] = useState<
    MembershipTemplate[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMembershipTemplates() {
      try {
        const response = await fetch(
          "/api/cong-khai/mau-the-thanh-vien?page=1&pageSize=12",
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result: MembershipTemplateResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Không thể tải danh sách mẫu thẻ thành viên.",
          );
        }

        if (!Array.isArray(result.data)) {
          throw new Error("Dữ liệu mẫu thẻ thành viên không hợp lệ.");
        }

        if (!controller.signal.aborted) {
          setMembershipTemplates(result.data);
          setError("");
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("[MEMBERSHIP TEMPLATE PAGE]", err);

        setError(
          err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadMembershipTemplates();

    return () => {
      controller.abort();
    };
  }, [retryKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRetryKey((current) => current + 1);
  };

  return (
    <main className="min-h-screen bg-[#FFF9FB]">
      <MembershipCardHero />

      <MembershipTemplateList
        membershipTemplates={membershipTemplates}
        loading={loading}
        error={error}
        onRetry={handleRetry}
      />
    </main>
  );
}
