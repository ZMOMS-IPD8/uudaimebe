"use client";

import { useCallback, useEffect, useState } from "react";

import AdminPageHeader from "../../components/common/AdminPageHeader";

import MemberGrowthChart from "./MemberGrowthChart";
import OrderStatistics from "./OrderStatistics";
import ReportFilters from "./ReportFilters";
import ReportSummary from "./ReportSummary";
import { ReportError, ReportLoading } from "./ReportStates";

import type {
  AdminMemberGrowth,
  AdminOrderStatistics,
  AdminReportSummary,
  ApiResponse,
  ReportData,
} from "./report-types";

function getLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getCurrentMonthRange() {
  const now = new Date();

  return {
    fromDate: getLocalDateString(
      new Date(now.getFullYear(), now.getMonth(), 1),
    ),
    toDate: getLocalDateString(now),
  };
}

async function fetchReportData(
  fromDate: string,
  toDate: string,
): Promise<ReportData> {
  const query = `tuNgay=${encodeURIComponent(fromDate)}&denNgay=${encodeURIComponent(toDate)}`;

  const endpoints = [
    `/api/quan-tri/bao-cao/tong-quan?${query}`,
    `/api/quan-tri/bao-cao/tang-truong-thanh-vien?${query}`,
    `/api/quan-tri/bao-cao/thong-ke-don-hang?${query}`,
  ];

  const responses = await Promise.all(
    endpoints.map(async (endpoint) => {
      const response = await fetch(endpoint, {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const result = (await response.json()) as
        | ApiResponse<
            AdminReportSummary | AdminMemberGrowth[] | AdminOrderStatistics[]
          >
        | undefined;

      if (!response.ok || !result?.success || result.data === undefined) {
        throw new Error(
          result?.message || "Không thể tải đầy đủ dữ liệu báo cáo.",
        );
      }

      return result.data;
    }),
  );

  return {
    summary: responses[0] as AdminReportSummary,
    memberGrowth: responses[1] as AdminMemberGrowth[],
    orderStatistics: responses[2] as AdminOrderStatistics[],
  };
}

export default function AdminReport() {
  const [initialRange] = useState(getCurrentMonthRange);

  const [fromDate, setFromDate] = useState(initialRange.fromDate);
  const [toDate, setToDate] = useState(initialRange.toDate);

  const [appliedFromDate, setAppliedFromDate] = useState(initialRange.fromDate);
  const [appliedToDate, setAppliedToDate] = useState(initialRange.toDate);

  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchReportData(appliedFromDate, appliedToDate)
      .then((result) => {
        if (cancelled) return;

        setData(result);
        setError("");
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        setError(
          err instanceof Error ? err.message : "Không thể tải dữ liệu báo cáo.",
        );
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [appliedFromDate, appliedToDate, reloadKey]);

  const handleApply = useCallback(() => {
    if (!fromDate || !toDate || fromDate > toDate) return;

    setLoading(true);
    setError("");

    if (fromDate === appliedFromDate && toDate === appliedToDate) {
      setReloadKey((current) => current + 1);
      return;
    }

    setAppliedFromDate(fromDate);
    setAppliedToDate(toDate);
  }, [fromDate, toDate, appliedFromDate, appliedToDate]);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError("");
    setReloadKey((current) => current + 1);
  }, []);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Báo cáo"
        description="Theo dõi tình hình phát triển thành viên, thẻ thành viên và hoạt động giao hàng của Cộng Đồng Bầu."
        breadcrumb="Báo cáo"
      />

      <ReportFilters
        fromDate={fromDate}
        toDate={toDate}
        loading={loading}
        onFromDateChange={setFromDate}
        onToDateChange={setToDate}
        onApply={handleApply}
      />

      {error && <ReportError message={error} onRetry={handleRetry} />}

      {loading && !data ? (
        <ReportLoading />
      ) : data ? (
        <div className="space-y-6">
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-200 border-t-[#D7407A]" />
              Đang cập nhật dữ liệu báo cáo...
            </div>
          )}

          <ReportSummary data={data.summary} />

          <div className="grid gap-6 xl:grid-cols-2">
            <MemberGrowthChart data={data.memberGrowth} />
            <OrderStatistics data={data.orderStatistics} />
          </div>
        </div>
      ) : !error ? (
        <ReportLoading />
      ) : null}
    </div>
  );
}
