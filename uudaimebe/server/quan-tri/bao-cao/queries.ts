import "server-only";

import { ensureAdmin, queryOne, queryRows } from "../shared";

import type {
  AdminReportSummary,
  AdminMemberGrowth,
  AdminOrderStatistics,
} from "./types";

export async function getAdminReportSummary(
  fromDate: string,
  toDate: string,
): Promise<AdminReportSummary> {
  await ensureAdmin();

  const row = await queryOne<AdminReportSummary>(
    `
      SELECT
        (SELECT COUNT(*)::int FROM thanh_vien) AS tong_thanh_vien,
        (
          SELECT COUNT(*)::int
          FROM thanh_vien
          WHERE ngay_tao >= $1::date
            AND ngay_tao < ($2::date + INTERVAL '1 day')
        ) AS thanh_vien_moi,
        (
          SELECT COUNT(*)::int
          FROM the_thanh_vien
          WHERE ngay_tao >= $1::date
            AND ngay_tao < ($2::date + INTERVAL '1 day')
        ) AS tong_the,
        (
          SELECT COUNT(*)::int
          FROM the_thanh_vien
          WHERE trang_thai = 'da_kich_hoat'
            AND ngay_kich_hoat >= $1::date
            AND ngay_kich_hoat < ($2::date + INTERVAL '1 day')
        ) AS the_da_kich_hoat,
        (
          SELECT COUNT(*)::int
          FROM don_giao_hang
          WHERE ngay_tao >= $1::date
            AND ngay_tao < ($2::date + INTERVAL '1 day')
        ) AS tong_don,
        (
          SELECT COUNT(*)::int
          FROM don_giao_hang
          WHERE trang_thai = 'giao_thanh_cong'
            AND ngay_tao >= $1::date
            AND ngay_tao < ($2::date + INTERVAL '1 day')
        ) AS don_thanh_cong,
        (
          SELECT COUNT(*)::int
          FROM don_giao_hang
          WHERE trang_thai = 'da_huy'
            AND ngay_tao >= $1::date
            AND ngay_tao < ($2::date + INTERVAL '1 day')
        ) AS don_da_huy
    `,
    [fromDate, toDate],
  );

  return (
    row ?? {
      tong_thanh_vien: 0,
      thanh_vien_moi: 0,
      tong_the: 0,
      the_da_kich_hoat: 0,
      tong_don: 0,
      don_thanh_cong: 0,
      don_da_huy: 0,
    }
  );
}

export async function getAdminMemberGrowth(fromDate: string, toDate: string) {
  await ensureAdmin();

  return queryRows<AdminMemberGrowth>(
    `
      SELECT
        TO_CHAR(DATE_TRUNC('month', ngay_tao), 'YYYY-MM') AS thang,
        COUNT(*)::int AS so_luong
      FROM thanh_vien
      WHERE ngay_tao >= $1::date
        AND ngay_tao < ($2::date + INTERVAL '1 day')
      GROUP BY DATE_TRUNC('month', ngay_tao)
      ORDER BY DATE_TRUNC('month', ngay_tao)
    `,
    [fromDate, toDate],
  );
}

export async function getAdminOrderStatistics(
  fromDate: string,
  toDate: string,
) {
  await ensureAdmin();

  return queryRows<AdminOrderStatistics>(
    `
      SELECT
        trang_thai,
        COUNT(*)::int AS so_luong
      FROM don_giao_hang
      WHERE ngay_tao >= $1::date
        AND ngay_tao < ($2::date + INTERVAL '1 day')
      GROUP BY trang_thai
      ORDER BY trang_thai
    `,
    [fromDate, toDate],
  );
}
