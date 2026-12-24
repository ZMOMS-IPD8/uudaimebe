import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminCardTemplateById,
  getAdminTemplateProducts,
  updateAdminCardTemplate,
} from "@/server/quan-tri";

import type { AdminCardTemplateInput } from "@/server/quan-tri/mau-the-thanh-vien/types";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ALLOWED_FIELDS = [
  "ma_the",
  "ten_the",
  "slug",
  "mo_ta",
  "noi_dung_chi_tiet",
  "anh_the",
  "anh_bia",
  "gia_niem_yet",
  "gia_ban",
  "trang_thai",
  "thu_tu_hien_thi",
];

function validateTemplateInput(input: Record<string, unknown>): string | null {
  if (
    typeof input.ma_the !== "string" ||
    !input.ma_the.trim() ||
    typeof input.ten_the !== "string" ||
    !input.ten_the.trim() ||
    typeof input.slug !== "string" ||
    !input.slug.trim()
  ) {
    return "Mã thẻ, tên thẻ và slug là bắt buộc.";
  }

  for (const field of ["mo_ta", "noi_dung_chi_tiet", "anh_the", "anh_bia"]) {
    if (
      input[field] !== undefined &&
      input[field] !== null &&
      typeof input[field] !== "string"
    ) {
      return `Dữ liệu trường ${field} không hợp lệ.`;
    }
  }

  for (const field of ["gia_niem_yet", "gia_ban"]) {
    if (
      input[field] !== undefined &&
      (typeof input[field] !== "number" ||
        !Number.isFinite(input[field]) ||
        input[field] < 0)
    ) {
      return `${field} không hợp lệ.`;
    }
  }

  const giaNiemYet =
    typeof input.gia_niem_yet === "number" ? input.gia_niem_yet : 0;

  const giaBan = typeof input.gia_ban === "number" ? input.gia_ban : 0;

  if (giaBan > giaNiemYet) {
    return "Giá bán phải từ 0 đến giá niêm yết.";
  }

  if (input.trang_thai !== undefined && typeof input.trang_thai !== "boolean") {
    return "Trạng thái mẫu thẻ không hợp lệ.";
  }

  if (
    input.thu_tu_hien_thi !== undefined &&
    (typeof input.thu_tu_hien_thi !== "number" ||
      !Number.isInteger(input.thu_tu_hien_thi) ||
      input.thu_tu_hien_thi < 0)
  ) {
    return "Thứ tự hiển thị không hợp lệ.";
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
          message: "Mã mẫu thẻ không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const template = await getAdminCardTemplateById(id);

    if (!template) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy mẫu thẻ.",
        },
        { status: 404 },
      );
    }

    const products = await getAdminTemplateProducts(id);

    return NextResponse.json(
      {
        success: true,
        data: {
          template,
          products,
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
    console.error("[ADMIN API - CARD TEMPLATE DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải thông tin mẫu thẻ.",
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
          message: "Mã mẫu thẻ không hợp lệ.",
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
          message: "Dữ liệu mẫu thẻ không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;

    const invalidField = Object.keys(input).find(
      (key) => !ALLOWED_FIELDS.includes(key),
    );

    if (invalidField) {
      return NextResponse.json(
        {
          success: false,
          message: `Trường dữ liệu không được hỗ trợ: ${invalidField}.`,
        },
        { status: 400 },
      );
    }

    const validation = validateTemplateInput(input);

    if (validation) {
      return NextResponse.json(
        {
          success: false,
          message: validation,
        },
        { status: 400 },
      );
    }

    await updateAdminCardTemplate(
      id,
      input as unknown as AdminCardTemplateInput,
    );

    return NextResponse.json(
      {
        success: true,
        message: "Cập nhật mẫu thẻ thành công.",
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

    if (message === "Không tìm thấy mẫu thẻ.") {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 404 },
      );
    }

    if (
      message === "Mã thẻ, tên thẻ và slug là bắt buộc." ||
      message === "Giá bán phải từ 0 đến giá niêm yết."
    ) {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 400 },
      );
    }

    console.error("[ADMIN API - UPDATE CARD TEMPLATE]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể cập nhật mẫu thẻ.",
      },
      { status: 500 },
    );
  }
}
