import { connection, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { getAdminDeliveryOrders } from "@/server/quan-tri";

import type {
  AdminDeliveryOrderFilters,
  DeliveryOrderStatus,
} from "@/server/quan-tri/don-giao-hang/types";

const DELIVERY_ORDER_STATUSES: DeliveryOrderStatus[] = [
  "cho_xu_ly",
  "da_xac_nhan",
  "dang_giao",
  "giao_thanh_cong",
  "da_huy",
  "tu_choi",
];

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

export async function GET(request: Request) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() ?? "";
    const trangThai = searchParams.get("trangThai") ?? "";
    const tuNgay = searchParams.get("tuNgay") ?? "";
    const denNgay = searchParams.get("denNgay") ?? "";

    const pageValue = searchParams.get("page");
    const limitValue = searchParams.get("limit");

    const page = pageValue === null ? 1 : Number(pageValue);
    const limit = limitValue === null ? 20 : Number(limitValue);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return errorResponse("Thông tin phân trang không hợp lệ.", 400);
    }

    if (
      trangThai &&
      !DELIVERY_ORDER_STATUSES.includes(trangThai as DeliveryOrderStatus)
    ) {
      return errorResponse("Trạng thái đơn hàng không hợp lệ.", 400);
    }

    if (tuNgay && !isValidDate(tuNgay)) {
      return errorResponse("Ngày bắt đầu không hợp lệ.", 400);
    }

    if (denNgay && !isValidDate(denNgay)) {
      return errorResponse("Ngày kết thúc không hợp lệ.", 400);
    }

    if (tuNgay && denNgay && tuNgay > denNgay) {
      return errorResponse(
        "Ngày bắt đầu không được lớn hơn ngày kết thúc.",
        400,
      );
    }

    const filters: AdminDeliveryOrderFilters = {
      search,
      trangThai: trangThai ? (trangThai as DeliveryOrderStatus) : undefined,
      tuNgay: tuNgay || undefined,
      denNgay: denNgay || undefined,
      page,
      limit,
    };

    const data = await getAdminDeliveryOrders(filters);

    return NextResponse.json(
      {
        success: true,
        data,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN API - DELIVERY ORDERS]", error);

    return errorResponse("Không thể tải danh sách đơn giao hàng.", 500);
  }
}
