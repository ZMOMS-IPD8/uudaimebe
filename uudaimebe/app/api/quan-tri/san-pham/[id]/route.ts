import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminProductById,
  updateAdminProduct,
  setAdminProductStatus,
} from "@/server/quan-tri";

import type { AdminProductInput } from "@/server/quan-tri/san-pham/types";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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
          message: "Mã sản phẩm không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const product = await getAdminProductById(id);

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy sản phẩm.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: product,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN API - PRODUCT DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải thông tin sản phẩm.",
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
          message: "Mã sản phẩm không hợp lệ.",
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
          message: "Dữ liệu sản phẩm không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;

    if (Object.keys(input).length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng cung cấp thông tin cần cập nhật.",
        },
        { status: 400 },
      );
    }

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

    if (
      Object.keys(input).length === 1 &&
      typeof input.trang_thai === "boolean"
    ) {
      await setAdminProductStatus(id, input.trang_thai);
    } else {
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

      await updateAdminProduct(id, input as unknown as AdminProductInput);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Cập nhật sản phẩm thành công.",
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

    if (message === "Không tìm thấy sản phẩm.") {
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

    console.error("[ADMIN API - UPDATE PRODUCT]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể cập nhật sản phẩm.",
      },
      { status: 500 },
    );
  }
}
