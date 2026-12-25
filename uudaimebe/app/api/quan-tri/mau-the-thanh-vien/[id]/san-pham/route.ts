import { connection, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminCardTemplateById,
  getAdminTemplateProducts,
  setAdminTemplateProducts,
} from "@/server/quan-tri";

import type { AdminTemplateProductInput } from "@/server/quan-tri/mau-the-thanh-vien/types";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateProducts(
  value: unknown,
): { products: AdminTemplateProductInput[] } | { error: string } {
  if (!Array.isArray(value)) {
    return { error: "Danh sách sản phẩm không hợp lệ." };
  }

  if (value.length > 500) {
    return { error: "Danh sách sản phẩm vượt quá giới hạn cho phép." };
  }

  const products: AdminTemplateProductInput[] = [];
  const productIds = new Set<string>();

  const allowedFields = [
    "san_pham_id",
    "so_luong",
    "thu_tu_hien_thi",
    "trang_thai",
  ];

  for (const [index, item] of value.entries()) {
    if (!isObject(item)) {
      return {
        error: `Thông tin sản phẩm tại vị trí ${index + 1} không hợp lệ.`,
      };
    }

    if (Object.keys(item).some((key) => !allowedFields.includes(key))) {
      return {
        error: `Sản phẩm tại vị trí ${index + 1} chứa trường không hợp lệ.`,
      };
    }

    if (
      typeof item.san_pham_id !== "string" ||
      !UUID_REGEX.test(item.san_pham_id)
    ) {
      return {
        error: `Mã sản phẩm tại vị trí ${index + 1} không hợp lệ.`,
      };
    }

    const productId = item.san_pham_id.toLowerCase();

    if (productIds.has(productId)) {
      return {
        error: "Không được chọn trùng sản phẩm trong cùng một mẫu thẻ.",
      };
    }

    if (
      typeof item.so_luong !== "number" ||
      !Number.isSafeInteger(item.so_luong) ||
      item.so_luong <= 0
    ) {
      return {
        error: "Số lượng sản phẩm phải là số nguyên lớn hơn 0.",
      };
    }

    if (
      item.thu_tu_hien_thi !== undefined &&
      (typeof item.thu_tu_hien_thi !== "number" ||
        !Number.isSafeInteger(item.thu_tu_hien_thi) ||
        item.thu_tu_hien_thi < 0)
    ) {
      return {
        error: "Thứ tự hiển thị phải là số nguyên không âm.",
      };
    }

    if (item.trang_thai !== undefined && typeof item.trang_thai !== "boolean") {
      return {
        error: "Trạng thái sản phẩm không hợp lệ.",
      };
    }

    productIds.add(productId);

    products.push({
      san_pham_id: productId,
      so_luong: item.so_luong,
      thu_tu_hien_thi: item.thu_tu_hien_thi as number | undefined,
      trang_thai: item.trang_thai as boolean | undefined,
    });
  }

  return { products };
}

function getErrorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("không tìm thấy mẫu thẻ")) {
    return { status: 404, message };
  }

  const validationMessages = [
    "không hợp lệ",
    "không được",
    "phải là",
    "không tồn tại",
    "lớn hơn 0",
    "trùng",
  ];

  if (validationMessages.some((item) => lowerMessage.includes(item))) {
    return { status: 400, message };
  }

  return {
    status: 500,
    message: "Đã xảy ra lỗi khi cập nhật sản phẩm trong mẫu thẻ.",
  };
}

export async function GET(_request: Request, { params }: RouteContext) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) return error;

  try {
    const { id } = await params;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        { success: false, message: "Mã mẫu thẻ không hợp lệ." },
        { status: 400 },
      );
    }

    const template = await getAdminCardTemplateById(id);

    if (!template) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy mẫu thẻ." },
        { status: 404 },
      );
    }

    const products = await getAdminTemplateProducts(id);

    return NextResponse.json(
      { success: true, data: products },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách sản phẩm của mẫu thẻ.",
      },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) return error;

  try {
    const { id } = await params;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        { success: false, message: "Mã mẫu thẻ không hợp lệ." },
        { status: 400 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Dữ liệu JSON không hợp lệ." },
        { status: 400 },
      );
    }

    if (
      !isObject(body) ||
      Object.keys(body).length !== 1 ||
      !Object.prototype.hasOwnProperty.call(body, "products")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu chỉ được chứa danh sách products.",
        },
        { status: 400 },
      );
    }

    const validation = validateProducts(body.products);

    if ("error" in validation) {
      return NextResponse.json(
        { success: false, message: validation.error },
        { status: 400 },
      );
    }

    const result = await setAdminTemplateProducts(id, validation.products);

    return NextResponse.json(
      { success: true, data: result },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    const details = getErrorResponse(error);

    return NextResponse.json(
      { success: false, message: details.message },
      {
        status: details.status,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
