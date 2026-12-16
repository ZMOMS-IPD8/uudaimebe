"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import MembershipCardHero from "./components/MembershipCardHero";
import MembershipTemplateList from "./components/MembershipTemplateList";

import type {
  MembershipTemplate,
  MembershipTemplateResponse,
} from "./types/membershipTemplate.types";

const API_URL = "/api/cong-khai/mau-the-thanh-vien?page=1&pageSize=100";

export default function MembershipTemplatePage() {
  const [membershipTemplates, setMembershipTemplates] = useState<
    MembershipTemplate[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Quản lý request hiện tại để tránh request cũ ghi đè dữ liệu mới.
  const activeControllerRef = useRef<AbortController | null>(null);

  // Hàm thực hiện request.
  // Chỉ được gọi từ thao tác người dùng, không gọi trực tiếp trong effect.
  const loadMembershipTemplates = useCallback((controller: AbortController) => {
    const { signal } = controller;

    fetch(API_URL, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal,
    })
      .then(async (response) => {
        let result: MembershipTemplateResponse;

        try {
          result = (await response.json()) as MembershipTemplateResponse;
        } catch {
          throw new Error("Máy chủ trả về dữ liệu không hợp lệ.");
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Không thể tải danh sách mẫu thẻ thành viên.",
          );
        }

        if (!Array.isArray(result.data)) {
          throw new Error("Dữ liệu danh sách mẫu thẻ thành viên không hợp lệ.");
        }

        return result.data;
      })
      .then((data) => {
        if (signal.aborted || activeControllerRef.current !== controller) {
          return;
        }

        setMembershipTemplates(data);
        setError("");
      })
      .catch((err: unknown) => {
        if (signal.aborted || activeControllerRef.current !== controller) {
          return;
        }

        console.error("[MEMBERSHIP TEMPLATE PAGE]", err);

        setMembershipTemplates([]);

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải danh sách mẫu thẻ thành viên.",
        );
      })
      .finally(() => {
        if (!signal.aborted && activeControllerRef.current === controller) {
          activeControllerRef.current = null;
          setLoading(false);
        }
      });
  }, []);

  // Chỉ khởi tạo request và xử lý cleanup.
  // Không gọi hàm cập nhật state đồng bộ trong effect.
  useEffect(() => {
    const controller = new AbortController();

    activeControllerRef.current = controller;

    fetch(API_URL, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        let result: MembershipTemplateResponse;

        try {
          result = (await response.json()) as MembershipTemplateResponse;
        } catch {
          throw new Error("Máy chủ trả về dữ liệu không hợp lệ.");
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Không thể tải danh sách mẫu thẻ thành viên.",
          );
        }

        if (!Array.isArray(result.data)) {
          throw new Error("Dữ liệu danh sách mẫu thẻ thành viên không hợp lệ.");
        }

        return result.data;
      })
      .then((data) => {
        if (
          controller.signal.aborted ||
          activeControllerRef.current !== controller
        ) {
          return;
        }

        setMembershipTemplates(data);
        setError("");
      })
      .catch((err: unknown) => {
        if (
          controller.signal.aborted ||
          activeControllerRef.current !== controller
        ) {
          return;
        }

        console.error("[MEMBERSHIP TEMPLATE PAGE]", err);

        setMembershipTemplates([]);

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải danh sách mẫu thẻ thành viên.",
        );
      })
      .finally(() => {
        if (
          !controller.signal.aborted &&
          activeControllerRef.current === controller
        ) {
          activeControllerRef.current = null;
          setLoading(false);
        }
      });

    return () => {
      activeControllerRef.current?.abort();
      activeControllerRef.current = null;
    };
  }, []);

  // Thử tải lại khi người dùng nhấn nút.
  const handleRetry = useCallback(() => {
    activeControllerRef.current?.abort();

    const controller = new AbortController();
    activeControllerRef.current = controller;

    setLoading(true);
    setError("");

    loadMembershipTemplates(controller);
  }, [loadMembershipTemplates]);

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
