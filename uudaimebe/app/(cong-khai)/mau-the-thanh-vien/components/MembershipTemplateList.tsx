"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Package, RefreshCw } from "lucide-react";

import type {
  MembershipTemplate,
  MembershipTemplateResponse,
} from "../types/membershipTemplate.types";

import MembershipTemplateCard from "./MembershipTemplateCard";

interface MembershipTemplateListProps {
  zaloUrl: string;
}

const API_URL = "/api/cong-khai/mau-the-thanh-vien?page=1&pageSize=100";

function TemplateLoading() {
  return (
    <div className="mt-12 grid grid-cols-1 items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-pink-100 bg-white"
        >
          <div className="aspect-[16/10] animate-pulse bg-pink-50" />

          <div className="space-y-4 p-6">
            <div className="h-5 w-2/3 animate-pulse rounded bg-pink-50" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
            <div className="h-20 animate-pulse rounded-xl bg-pink-50" />
            <div className="h-11 animate-pulse rounded-xl bg-pink-50" />
          </div>
        </div>
      ))}
    </div>
  );
}

function TemplateError({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div className="mt-12 rounded-2xl border border-red-100 bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
        <RefreshCw size={24} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#28202A]">
        Không thể tải dữ liệu
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {error}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#BD3269]"
      >
        <RefreshCw size={16} />
        Thử lại
      </button>
    </div>
  );
}

function TemplateEmpty() {
  return (
    <div className="mt-12 rounded-2xl border border-pink-100 bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pink-50 text-[#D7407A]">
        <Package size={28} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#28202A]">
        Thẻ thành viên đang được cập nhật
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        Thông tin các thẻ thành viên Cộng Đồng Bầu sẽ sớm được cập nhật.
      </p>
    </div>
  );
}

export default function MembershipTemplateList({
  zaloUrl,
}: MembershipTemplateListProps) {
  const [membershipTemplates, setMembershipTemplates] = useState<
    MembershipTemplate[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const activeControllerRef = useRef<AbortController | null>(null);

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
            result.message || "Không thể tải danh sách thẻ thành viên.",
          );
        }

        if (!Array.isArray(result.data)) {
          throw new Error("Dữ liệu danh sách thẻ thành viên không hợp lệ.");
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

        console.error("[MEMBERSHIP TEMPLATE LIST]", err);

        setMembershipTemplates([]);

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải danh sách thẻ thành viên.",
        );
      })
      .finally(() => {
        if (!signal.aborted && activeControllerRef.current === controller) {
          activeControllerRef.current = null;
          setLoading(false);
        }
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    activeControllerRef.current = controller;

    loadMembershipTemplates(controller);

    return () => {
      controller.abort();

      if (activeControllerRef.current === controller) {
        activeControllerRef.current = null;
      }
    };
  }, [loadMembershipTemplates]);

  const handleRetry = useCallback(() => {
    activeControllerRef.current?.abort();

    const controller = new AbortController();

    activeControllerRef.current = controller;

    setLoading(true);
    setError("");

    loadMembershipTemplates(controller);
  }, [loadMembershipTemplates]);

  return (
    <section className="container-app py-16 sm:py-20">
      <div className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-[0.2em] text-[#D7407A]">
            CỘNG ĐỒNG BẦU
          </p>

          <h2 className="mt-3 text-2xl font-extrabold text-[#28202A] sm:text-3xl">
            Thẻ thành viên Cộng Đồng Bầu
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Khám phá những đặc quyền và quyền lợi dành riêng cho mẹ và bé.
          </p>
        </div>

        {!loading && !error && membershipTemplates.length > 0 && (
          <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-pink-50 px-4 py-2 text-sm font-semibold text-[#D7407A] sm:self-auto">
            <Package size={16} />
            {membershipTemplates.length} thẻ thành viên
          </div>
        )}
      </div>

      {loading && <TemplateLoading />}

      {!loading && error && (
        <TemplateError error={error} onRetry={handleRetry} />
      )}

      {!loading && !error && membershipTemplates.length === 0 && (
        <TemplateEmpty />
      )}

      {!loading && !error && membershipTemplates.length > 0 && (
        <div className="mt-10 grid grid-cols-1 items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {membershipTemplates.map((template, index) => (
            <MembershipTemplateCard
              key={template.id}
              template={template}
              index={index}
              zaloUrl={zaloUrl}
            />
          ))}
        </div>
      )}
    </section>
  );
}
