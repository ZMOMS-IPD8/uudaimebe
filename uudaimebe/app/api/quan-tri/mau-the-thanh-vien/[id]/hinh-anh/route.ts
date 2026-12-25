import { connection, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { updateAdminCardTemplateImages } from "@/server/quan-tri";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const allowedFields = ["anh_the", "anh_bia"];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateImageInput(body: Record<string, unknown>) {
  const fields = Object.keys(body);

  if (fields.length === 0) {
    return "Vui lòng cung cấp hình ảnh cần cập nhật.";
  }

  if (fields.some((field) => !allowedFields.includes(field))) {
    return "Dữ liệu chứa trường không hợp lệ.";
  }

  for (const field of fields) {
    const value = body[field];

    if (value !== null && typeof value !== "string") {
      return `${field} phải là URL hình ảnh hoặc null.`;
    }

    if (typeof value === "string" && value.trim()) {
      try {
        const imageUrl = new URL(value.trim());

        if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:") {
          return `${field} phải sử dụng URL HTTP hoặc HTTPS.`;
        }
      } catch {
        return `${field} không phải URL hình ảnh hợp lệ.`;
      }
    }
  }

  return null;
}

function getErrorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("không tìm thấy")) {
    return { status: 404, message };
  }

  const validationMessages = [
    "không hợp lệ",
    "không được",
    "phải là",
    "vui lòng",
  ];

  if (validationMessages.some((item) => lowerMessage.includes(item))) {
    return { status: 400, message };
  }

  return {
    status: 500,
    message: "Đã xảy ra lỗi khi cập nhật hình ảnh mẫu thẻ.",
  };
}

export async function PATCH(request: Request, { params }: RouteContext) {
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

    if (!isObject(body)) {
      return NextResponse.json(
        { success: false, message: "Dữ liệu gửi lên không hợp lệ." },
        { status: 400 },
      );
    }

    const validationError = validateImageInput(body);

    if (validationError) {
      return NextResponse.json(
        { success: false, message: validationError },
        { status: 400 },
      );
    }

    const result = await updateAdminCardTemplateImages(id, {
      anh_the: body.anh_the as string | null | undefined,
      anh_bia: body.anh_bia as string | null | undefined,
    });

    return NextResponse.json(
      {
        success: true,
        data: result,
        message: "Cập nhật hình ảnh mẫu thẻ thành công.",
      },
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
