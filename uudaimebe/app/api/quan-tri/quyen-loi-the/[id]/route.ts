import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminCardBenefitById,
  updateAdminCardBenefit,
  setAdminCardBenefitStatus,
} from "@/server/quan-tri";

import type { UpdateAdminCardBenefitInput } from "@/server/quan-tri/quyen-loi-the/types";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ALLOWED_FIELDS = [
  "ten_san_pham_luu",
  "ma_san_pham_luu",
  "anh_san_pham_luu",
  "so_luong",
  "trang_thai",
];

function validateInput(input: Record<string, unknown>): string | null {
  if (
    typeof input.ten_san_pham_luu !== "string" ||
    !input.ten_san_pham_luu.trim()
  ) {
    return "Tên sản phẩm không được để trống.";
  }

  if (
    input.ma_san_pham_luu !== undefined &&
    input.ma_san_pham_luu !== null &&
    typeof input.ma_san_pham_luu !== "string"
  ) {
    return "Mã sản phẩm không hợp lệ.";
  }

  if (
    input.anh_san_pham_luu !== undefined &&
    input.anh_san_pham_luu !== null &&
    typeof input.anh_san_pham_luu !== "string"
  ) {
    return "Ảnh sản phẩm không hợp lệ.";
  }

  if (
    !Number.isInteger(input.so_luong) ||
    typeof input.so_luong !== "number" ||
    input.so_luong < 1
  ) {
    return "Số lượng phải là số nguyên lớn hơn 0.";
  }

  if (typeof input.trang_thai !== "boolean") {
    return "Trạng thái quyền lợi không hợp lệ.";
  }

  return null;
}

export async function GET(_request: Request, { params }: RouteContext) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const { id } = await params;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Mã quyền lợi không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const benefit = await getAdminCardBenefitById(id);

    if (!benefit) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy quyền lợi thẻ.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: benefit,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN API - CARD BENEFIT DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải thông tin quyền lợi thẻ.",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const { id } = await params;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Mã quyền lợi không hợp lệ.",
        },
        { status: 400 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu JSON không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu quyền lợi không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;
    const keys = Object.keys(input);

    if (keys.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng cung cấp thông tin cần cập nhật.",
        },
        { status: 400 },
      );
    }

    const invalidField = keys.find((key) => !ALLOWED_FIELDS.includes(key));

    if (invalidField) {
      return NextResponse.json(
        {
          success: false,
          message: `Trường dữ liệu không được hỗ trợ: ${invalidField}.`,
        },
        { status: 400 },
      );
    }

    if (keys.length === 1 && typeof input.trang_thai === "boolean") {
      await setAdminCardBenefitStatus(id, input.trang_thai);
    } else {
      const validation = validateInput(input);

      if (validation) {
        return NextResponse.json(
          {
            success: false,
            message: validation,
          },
          { status: 400 },
        );
      }

      await updateAdminCardBenefit(
        id,
        input as unknown as UpdateAdminCardBenefitInput,
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Cập nhật quyền lợi thẻ thành công.",
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "Không tìm thấy quyền lợi thẻ.") {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 404 },
      );
    }

    if (
      message === "Tên sản phẩm không được để trống." ||
      message === "Số lượng phải là số nguyên lớn hơn 0." ||
      message === "Số lượng mới không được nhỏ hơn số lượng đã đặt và đã giao."
    ) {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 400 },
      );
    }

    console.error("[ADMIN API - UPDATE CARD BENEFIT]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể cập nhật quyền lợi thẻ.",
      },
      { status: 500 },
    );
  }
}
