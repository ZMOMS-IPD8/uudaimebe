import { connection, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { getAdminProducts, createAdminProduct } from "@/server/quan-tri";

import type { AdminProductInput } from "@/server/quan-tri/san-pham/types";

const ALLOWED_FIELDS = [
  "ten_san_pham",
  "mo_ta",
  "anh_san_pham",
  "trang_thai",
  "slug",
  "don_vi_tinh",
  "thuong_hieu",
  "anh_phu",
  "gia_niem_yet",
];

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function validateProductInput(input: Record<string, unknown>): string | null {
  if (typeof input.ten_san_pham !== "string" || !input.ten_san_pham.trim()) {
    return "Tên sản phẩm không được để trống.";
  }

  if (typeof input.slug !== "string" || !input.slug.trim()) {
    return "Slug không được để trống.";
  }

  for (const field of ["mo_ta", "anh_san_pham", "don_vi_tinh", "thuong_hieu"]) {
    if (
      input[field] !== undefined &&
      input[field] !== null &&
      typeof input[field] !== "string"
    ) {
      return `Dữ liệu trường ${field} không hợp lệ.`;
    }
  }

  if (input.trang_thai !== undefined && typeof input.trang_thai !== "boolean") {
    return "Trạng thái sản phẩm không hợp lệ.";
  }

  if (
    input.anh_phu !== undefined &&
    (!Array.isArray(input.anh_phu) ||
      !input.anh_phu.every((item) => typeof item === "string"))
  ) {
    return "Danh sách ảnh phụ không hợp lệ.";
  }

  if (
    input.gia_niem_yet !== undefined &&
    (typeof input.gia_niem_yet !== "number" ||
      !Number.isSafeInteger(input.gia_niem_yet) ||
      input.gia_niem_yet < 0)
  ) {
    return "Giá niêm yết không hợp lệ.";
  }

  return null;
}

function validateAllowedFields(input: Record<string, unknown>): string | null {
  const invalidField = Object.keys(input).find(
    (key) => !ALLOWED_FIELDS.includes(key),
  );

  return invalidField
    ? `Trường dữ liệu không được hỗ trợ: ${invalidField}.`
    : null;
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

    const data = await getAdminProducts({
      search,
      trangThai,
      page,
      limit,
    });

    return jsonResponse({
      success: true,
      data,
    });
  } catch (error) {
    console.error("[ADMIN API - PRODUCTS]", error);

    return jsonResponse(
      {
        success: false,
        message: "Không thể tải danh sách sản phẩm.",
      },
      500,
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
      return jsonResponse(
        {
          success: false,
          message: "Dữ liệu JSON không hợp lệ.",
        },
        400,
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse(
        {
          success: false,
          message: "Dữ liệu sản phẩm không hợp lệ.",
        },
        400,
      );
    }

    const input = body as Record<string, unknown>;

    const allowedFieldsError = validateAllowedFields(input);

    if (allowedFieldsError) {
      return jsonResponse(
        {
          success: false,
          message: allowedFieldsError,
        },
        400,
      );
    }

    const validation = validateProductInput(input);

    if (validation) {
      return jsonResponse(
        {
          success: false,
          message: validation,
        },
        400,
      );
    }

    const product = await createAdminProduct(
      input as unknown as AdminProductInput,
    );

    return jsonResponse(
      {
        success: true,
        message: "Tạo sản phẩm thành công.",
        data: product,
      },
      201,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (
      message === "Tên sản phẩm không được để trống." ||
      message === "Slug không được để trống." ||
      message === "Giá niêm yết không hợp lệ." ||
      message === "Trạng thái sản phẩm không hợp lệ." ||
      message === "Danh sách ảnh bổ sung không hợp lệ."
    ) {
      return jsonResponse(
        {
          success: false,
          message,
        },
        400,
      );
    }

    console.error("[ADMIN API - CREATE PRODUCT]", error);

    return jsonResponse(
      {
        success: false,
        message: "Không thể tạo sản phẩm.",
      },
      500,
    );
  }
}
