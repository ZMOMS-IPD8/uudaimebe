import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminCardTemplates,
  createAdminCardTemplate,
} from "@/server/quan-tri";

import type { AdminCardTemplateInput } from "@/server/quan-tri/mau-the-thanh-vien/types";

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

function validateTemplateInput(
  input: Record<string, unknown>,
  creating: boolean,
): string | null {
  if (
    creating &&
    (typeof input.ma_the !== "string" ||
      !input.ma_the.trim() ||
      typeof input.ten_the !== "string" ||
      !input.ten_the.trim() ||
      typeof input.slug !== "string" ||
      !input.slug.trim())
  ) {
    return "Mã thẻ, tên thẻ và slug là bắt buộc.";
  }

  if (
    !creating &&
    (typeof input.ma_the !== "string" ||
      !input.ma_the.trim() ||
      typeof input.ten_the !== "string" ||
      !input.ten_the.trim() ||
      typeof input.slug !== "string" ||
      !input.slug.trim())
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

export async function GET(request: Request) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") ?? "";
    const trangThaiParam = searchParams.get("trangThai");

    const trangThai =
      trangThaiParam === "true"
        ? true
        : trangThaiParam === "false"
          ? false
          : undefined;

    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 20);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Thông tin phân trang không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const data = await getAdminCardTemplates({
      search,
      trangThai,
      page,
      limit,
    });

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
    console.error("[ADMIN API - CARD TEMPLATES]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách mẫu thẻ.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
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

    const validation = validateTemplateInput(input, true);

    if (validation) {
      return NextResponse.json(
        {
          success: false,
          message: validation,
        },
        { status: 400 },
      );
    }

    const data = await createAdminCardTemplate(
      input as unknown as AdminCardTemplateInput,
    );

    return NextResponse.json(
      {
        success: true,
        message: "Tạo mẫu thẻ thành công.",
        data,
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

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

    console.error("[ADMIN API - CREATE CARD TEMPLATE]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tạo mẫu thẻ.",
      },
      { status: 500 },
    );
  }
}
