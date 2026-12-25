import { connection, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminCardTemplateById,
  getAdminTemplateProducts,
  updateAdminCardTemplate,
} from "@/server/quan-tri";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const allowedFields = [
  "ten_the",
  "slug",
  "mo_ta",
  "noi_dung_chi_tiet",
  "gia_niem_yet",
  "gia_ban",
  "trang_thai",
  "thu_tu_hien_thi",
];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateTemplateInput(body: Record<string, unknown>) {
  if (Object.keys(body).some((key) => !allowedFields.includes(key))) {
    return "Dữ liệu chứa trường không hợp lệ. Hình ảnh được cập nhật qua chức năng riêng.";
  }

  for (const field of ["ten_the", "slug"]) {
    if (typeof body[field] !== "string" || !body[field].trim()) {
      return `Trường ${field} không được để trống.`;
    }
  }

  for (const field of ["gia_niem_yet", "gia_ban"]) {
    if (
      typeof body[field] !== "number" ||
      !Number.isSafeInteger(body[field]) ||
      body[field] < 0
    ) {
      return `${field} phải là số nguyên không âm và nằm trong giới hạn an toàn.`;
    }
  }

  if ((body.gia_ban as number) > (body.gia_niem_yet as number)) {
    return "Giá bán không được lớn hơn giá niêm yết.";
  }

  for (const field of ["mo_ta", "noi_dung_chi_tiet"]) {
    if (
      body[field] !== undefined &&
      body[field] !== null &&
      typeof body[field] !== "string"
    ) {
      return `Trường ${field} phải là chuỗi hoặc null.`;
    }
  }

  if (body.trang_thai !== undefined && typeof body.trang_thai !== "boolean") {
    return "Trạng thái không hợp lệ.";
  }

  if (
    body.thu_tu_hien_thi !== undefined &&
    (!Number.isSafeInteger(body.thu_tu_hien_thi) ||
      (body.thu_tu_hien_thi as number) < 0)
  ) {
    return "Thứ tự hiển thị phải là số nguyên không âm.";
  }

  return null;
}

function getErrorResponse(error: unknown) {
  const dbError = error as {
    code?: string;
    constraint?: string;
  };

  if (dbError?.code === "23505") {
    if (dbError.constraint?.includes("slug")) {
      return { status: 409, message: "Slug đã tồn tại." };
    }

    return { status: 409, message: "Thông tin mẫu thẻ đã tồn tại." };
  }

  const message = error instanceof Error ? error.message : "";
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("không tìm thấy")) {
    return { status: 404, message };
  }

  const validationMessages = [
    "không hợp lệ",
    "không được để trống",
    "phải là",
    "không được lớn hơn",
    "bắt buộc",
  ];

  if (validationMessages.some((item) => lowerMessage.includes(item))) {
    return { status: 400, message };
  }

  return {
    status: 500,
    message: "Đã xảy ra lỗi khi xử lý mẫu thẻ.",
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
        { success: false, message: "ID mẫu thẻ không hợp lệ." },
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
      {
        success: true,
        data: { template, products },
      },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Không thể tải thông tin mẫu thẻ." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) return error;

  try {
    const { id } = await params;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        { success: false, message: "ID mẫu thẻ không hợp lệ." },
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

    if (!isObject(body)) {
      return NextResponse.json(
        { success: false, message: "Dữ liệu gửi lên không hợp lệ." },
        { status: 400 },
      );
    }

    const validationError = validateTemplateInput(body);

    if (validationError) {
      return NextResponse.json(
        { success: false, message: validationError },
        { status: 400 },
      );
    }

    const result = await updateAdminCardTemplate(id, {
      ten_the: (body.ten_the as string).trim(),
      slug: (body.slug as string).trim(),
      mo_ta: body.mo_ta as string | null | undefined,
      noi_dung_chi_tiet: body.noi_dung_chi_tiet as string | null | undefined,
      gia_niem_yet: body.gia_niem_yet as number,
      gia_ban: body.gia_ban as number,
      trang_thai: body.trang_thai as boolean | undefined,
      thu_tu_hien_thi: body.thu_tu_hien_thi as number | undefined,
    });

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
