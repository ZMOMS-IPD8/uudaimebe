import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminCardTemplateById,
  getAdminTemplateProducts,
  setAdminTemplateProducts,
} from "@/server/quan-tri";

import type { AdminTemplateProductInput } from "@/server/quan-tri/mau-the-thanh-vien/types";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validateProducts(products: unknown): string | null {
  if (!Array.isArray(products)) {
    return "Danh sách sản phẩm không hợp lệ.";
  }

  const productIds = new Set<string>();

  for (const [index, item] of products.entries()) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return `Sản phẩm tại vị trí ${index + 1} không hợp lệ.`;
    }

    const product = item as Record<string, unknown>;

    const allowedFields = [
      "san_pham_id",
      "so_luong",
      "thu_tu_hien_thi",
      "trang_thai",
    ];

    const invalidField = Object.keys(product).find(
      (key) => !allowedFields.includes(key),
    );

    if (invalidField) {
      return `Trường dữ liệu không được hỗ trợ: ${invalidField}.`;
    }

    if (
      typeof product.san_pham_id !== "string" ||
      !UUID_REGEX.test(product.san_pham_id)
    ) {
      return `Mã sản phẩm tại vị trí ${index + 1} không hợp lệ.`;
    }

    if (productIds.has(product.san_pham_id)) {
      return "Không được thêm trùng một sản phẩm vào mẫu thẻ.";
    }

    productIds.add(product.san_pham_id);

    if (
      typeof product.so_luong !== "number" ||
      !Number.isInteger(product.so_luong) ||
      product.so_luong < 1
    ) {
      return `Số lượng sản phẩm tại vị trí ${index + 1} phải là số nguyên lớn hơn 0.`;
    }

    if (
      product.thu_tu_hien_thi !== undefined &&
      (typeof product.thu_tu_hien_thi !== "number" ||
        !Number.isInteger(product.thu_tu_hien_thi) ||
        product.thu_tu_hien_thi < 0)
    ) {
      return `Thứ tự hiển thị tại vị trí ${index + 1} không hợp lệ.`;
    }

    if (
      product.trang_thai !== undefined &&
      typeof product.trang_thai !== "boolean"
    ) {
      return `Trạng thái sản phẩm tại vị trí ${index + 1} không hợp lệ.`;
    }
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
        data: products,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN API - TEMPLATE PRODUCTS]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách sản phẩm của mẫu thẻ.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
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
          message: "Dữ liệu gửi lên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;

    if (
      Object.keys(input).length !== 1 ||
      !Object.prototype.hasOwnProperty.call(input, "products")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu phải có trường products.",
        },
        { status: 400 },
      );
    }

    const validation = validateProducts(input.products);

    if (validation) {
      return NextResponse.json(
        {
          success: false,
          message: validation,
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

    await setAdminTemplateProducts(
      id,
      input.products as AdminTemplateProductInput[],
    );

    return NextResponse.json(
      {
        success: true,
        message: "Cập nhật danh sách sản phẩm trong mẫu thẻ thành công.",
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

    if (message === "Số lượng sản phẩm phải lớn hơn 0.") {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 400 },
      );
    }

    console.error("[ADMIN API - SET TEMPLATE PRODUCTS]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể cập nhật sản phẩm trong mẫu thẻ.",
      },
      { status: 500 },
    );
  }
}
