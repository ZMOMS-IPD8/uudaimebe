"use client";

import { useEffect, useState } from "react";

import AdminPageHeader from "../../components/common/AdminPageHeader";

import {
  DashboardError,
  DashboardModules,
  DashboardRecentActivity,
  DashboardStatistics,
  DashboardSystemInfo,
  DashboardWelcome,
} from "./DashboardSections";

import type { DashboardApiResponse, DashboardData } from "./dashboard-types";

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/quan-tri/tong-quan", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = (await response.json()) as DashboardApiResponse;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Không thể tải dữ liệu tổng quan.");
        }

        return result.data;
      })
      .then((dashboardData) => {
        if (controller.signal.aborted) return;

        setData(dashboardData);
        setError("");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Đã xảy ra lỗi khi tải dữ liệu.",
        );
      })
      .finally(() => {
        if (controller.signal.aborted) return;

        setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  function handleRefresh() {
    if (loading) return;

    setLoading(true);
    setError("");
    setReloadKey((current) => current + 1);
  }

  return (
    <div>
      <AdminPageHeader
        title="Tổng quan hệ thống"
        description="Theo dõi và quản lý hoạt động của hệ thống Ưu Đãi Mẹ Bé."
        breadcrumb="Tổng quan"
        actions={
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition-colors hover:border-[#F1B5CC] hover:text-[#D7407A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={loading ? "animate-spin" : ""}
            >
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M5.6 9a7 7 0 0 1 11.8-2L20 12M4 12l2.6 5a7 7 0 0 0 11.8-2" />
            </svg>
            {loading ? "Đang tải..." : "Làm mới dữ liệu"}
          </button>
        }
      />

      <DashboardWelcome />

      {error && <DashboardError message={error} onRetry={handleRefresh} />}

      <DashboardStatistics
        overview={data?.overview ?? null}
        loading={loading}
      />

      <DashboardRecentActivity
        members={data?.recentMembers ?? []}
        orders={data?.recentOrders ?? []}
        loading={loading}
      />

      <DashboardModules />

      <DashboardSystemInfo />
    </div>
  );
}
