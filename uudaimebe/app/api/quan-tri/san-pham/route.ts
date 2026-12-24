import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { getAdminProducts, createAdminProduct } from "@/server/quan-tri";

import type { AdminProductInput } from "@/server/quan-tri/san-pham/types";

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
    console.error("[ADMIN API - PRODUCTS]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách sản phẩm.",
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
          message: "Dữ liệu sản phẩm không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;

    const allowedFields = [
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

    const invalidField = Object.keys(input).find(
      (key) => !allowedFields.includes(key),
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

    const validation = validateProductInput(input);

    if (validation) {
      return NextResponse.json(
        {
          success: false,
          message: validation,
        },
        { status: 400 },
      );
    }

    const product = await createAdminProduct(
      input as unknown as AdminProductInput,
    );

    return NextResponse.json(
      {
        success: true,
        message: "Tạo sản phẩm thành công.",
        data: product,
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
      message === "Tên sản phẩm không được để trống." ||
      message === "Slug không được để trống." ||
      message === "Giá niêm yết không hợp lệ."
    ) {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 400 },
      );
    }

    console.error("[ADMIN API - CREATE PRODUCT]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tạo sản phẩm.",
      },
      { status: 500 },
    );
  }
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
      !Number.isFinite(input.gia_niem_yet) ||
      input.gia_niem_yet < 0)
  ) {
    return "Giá niêm yết không hợp lệ.";
  }

  return null;
}
