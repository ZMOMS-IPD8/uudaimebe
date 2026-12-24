import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminOverviewStats,
  getAdminRecentMembers,
  getAdminRecentOrders,
} from "@/server/quan-tri";

export async function GET() {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const [overview, recentMembers, recentOrders] = await Promise.all([
      getAdminOverviewStats(),
      getAdminRecentMembers(5),
      getAdminRecentOrders(5),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: {
          overview,
          recentMembers,
          recentOrders,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN API - TONG QUAN]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải dữ liệu tổng quan.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
