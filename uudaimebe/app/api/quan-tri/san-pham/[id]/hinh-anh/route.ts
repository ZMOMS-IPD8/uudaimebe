import { connection, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminProductById,
  updateAdminProductImages,
} from "@/server/quan-tri";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function isValidImageUrl(value: unknown): value is string | null {
  if (value === null) return true;

  if (typeof value !== "string" || !value.trim()) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) return error;

  try {
    const { id } = await context.params;

    if (!UUID_REGEX.test(id)) {
      return jsonResponse(
        {
          success: false,
          message: "ID sản phẩm không hợp lệ.",
        },
        400,
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonResponse(
        {
          success: false,
          message: "Dữ liệu gửi lên không hợp lệ.",
        },
        400,
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse(
        {
          success: false,
          message: "Dữ liệu hình ảnh không hợp lệ.",
        },
        400,
      );
    }

    const input = body as Record<string, unknown>;

    const allowedFields = ["anh_san_pham", "anh_phu"];

    const unknownFields = Object.keys(input).filter(
      (field) => !allowedFields.includes(field),
    );

    if (unknownFields.length > 0) {
      return jsonResponse(
        {
          success: false,
          message: `Trường dữ liệu không được hỗ trợ: ${unknownFields.join(", ")}`,
        },
        400,
      );
    }

    if (Object.keys(input).length === 0) {
      return jsonResponse(
        {
          success: false,
          message: "Vui lòng cung cấp hình ảnh cần cập nhật.",
        },
        400,
      );
    }

    if ("anh_san_pham" in input && !isValidImageUrl(input.anh_san_pham)) {
      return jsonResponse(
        {
          success: false,
          message: "Ảnh đại diện phải là URL hợp lệ hoặc null.",
        },
        400,
      );
    }

    if (
      "anh_phu" in input &&
      (!Array.isArray(input.anh_phu) ||
        !input.anh_phu.every(isValidImageUrl) ||
        input.anh_phu.some((image) => image === null))
    ) {
      return jsonResponse(
        {
          success: false,
          message: "Danh sách ảnh phụ không hợp lệ.",
        },
        400,
      );
    }

    const currentProduct = await getAdminProductById(id);

    if (!currentProduct) {
      return jsonResponse(
        {
          success: false,
          message: "Không tìm thấy sản phẩm.",
        },
        404,
      );
    }

    const result = await updateAdminProductImages(id, {
      anh_san_pham:
        "anh_san_pham" in input
          ? (input.anh_san_pham as string | null)
          : currentProduct.anh_san_pham,
      anh_phu:
        "anh_phu" in input
          ? (input.anh_phu as string[])
          : currentProduct.anh_phu,
    });

    return jsonResponse({
      success: true,
      message: "Cập nhật hình ảnh sản phẩm thành công.",
      data: result,
    });
  } catch (error) {
    console.error("PATCH /api/quan-tri/san-pham/[id]/hinh-anh:", error);

    return jsonResponse(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Không thể cập nhật hình ảnh sản phẩm.",
      },
      500,
    );
  }
}
