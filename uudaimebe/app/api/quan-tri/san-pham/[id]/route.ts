import { connection, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminProductById,
  updateAdminProduct,
  updateAdminProductImages,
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

const IMAGE_FIELDS = ["anh_san_pham", "anh_phu"];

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

async function getValidProductId(params: RouteContext["params"]) {
  const { id } = await params;

  if (!UUID_REGEX.test(id)) {
    return null;
  }

  return id;
}

export async function GET(_request: Request, { params }: RouteContext) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) {
    return error;
  }

  try {
    const id = await getValidProductId(params);

    if (!id) {
      return jsonResponse(
        {
          success: false,
          message: "ID sản phẩm không hợp lệ.",
        },
        400,
      );
    }

    const product = await getAdminProductById(id);

    if (!product) {
      return jsonResponse(
        {
          success: false,
          message: "Không tìm thấy sản phẩm.",
        },
        404,
      );
    }

    return jsonResponse({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("[ADMIN API - PRODUCT DETAIL]", error);

    return jsonResponse(
      {
        success: false,
        message: "Không thể tải thông tin sản phẩm.",
      },
      500,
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
    const id = await getValidProductId(params);

    if (!id) {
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

    if (Object.keys(input).length === 0) {
      return jsonResponse(
        {
          success: false,
          message: "Vui lòng cung cấp thông tin cần cập nhật.",
        },
        400,
      );
    }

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

    if (
      Object.keys(input).length === 1 &&
      typeof input.trang_thai === "boolean"
    ) {
      await setAdminProductStatus(id, input.trang_thai);

      return jsonResponse({
        success: true,
        message: "Cập nhật trạng thái sản phẩm thành công.",
      });
    }

    const isImageOnlyUpdate = Object.keys(input).every((key) =>
      IMAGE_FIELDS.includes(key),
    );

    if (isImageOnlyUpdate) {
      if (
        input.anh_san_pham !== undefined &&
        input.anh_san_pham !== null &&
        typeof input.anh_san_pham !== "string"
      ) {
        return jsonResponse(
          {
            success: false,
            message: "Ảnh đại diện sản phẩm không hợp lệ.",
          },
          400,
        );
      }

      if (
        input.anh_phu !== undefined &&
        (!Array.isArray(input.anh_phu) ||
          !input.anh_phu.every((item) => typeof item === "string"))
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

      await updateAdminProductImages(id, {
        anh_san_pham:
          input.anh_san_pham === undefined
            ? currentProduct.anh_san_pham
            : (input.anh_san_pham as string | null),
        anh_phu:
          input.anh_phu === undefined
            ? currentProduct.anh_phu
            : (input.anh_phu as string[]),
      });

      return jsonResponse({
        success: true,
        message: "Cập nhật hình ảnh sản phẩm thành công.",
      });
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

    await updateAdminProduct(id, input as unknown as AdminProductInput);

    return jsonResponse({
      success: true,
      message: "Cập nhật sản phẩm thành công.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "Không tìm thấy sản phẩm.") {
      return jsonResponse(
        {
          success: false,
          message,
        },
        404,
      );
    }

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

    console.error("[ADMIN API - UPDATE PRODUCT]", error);

    return jsonResponse(
      {
        success: false,
        message: "Không thể cập nhật sản phẩm.",
      },
      500,
    );
  }
}
