import { NextRequest, NextResponse } from "next/server";

import {
  activateMemberCard,
  ActivateMemberCardError,
} from "@/server/nhan-vien/kich-hoat-the";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

const MAX_REQUEST_SIZE = 6 * 1024 * 1024;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_NOTE_LENGTH = 2000;

const ALLOWED_FIELDS = new Set([
  "soDienThoai",
  "mauTheId",
  "ghiChu",
  "anhMinhChung",
]);

function jsonError(message: string, status: number, code?: string) {
  return NextResponse.json(
    {
      success: false,
      ...(code ? { code } : {}),
      message,
    },
    {
      status,
      headers: NO_STORE_HEADERS,
    },
  );
}

function isValidUUID(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function isValidVietnamesePhone(value: string) {
  return /^0[35789]\d{8}$/.test(value);
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (!contentType.toLowerCase().includes("multipart/form-data")) {
      return jsonError(
        "Định dạng dữ liệu không hợp lệ. Vui lòng gửi multipart/form-data.",
        415,
        "UNSUPPORTED_MEDIA_TYPE",
      );
    }

    const contentLengthHeader = request.headers.get("content-length");

    if (contentLengthHeader !== null) {
      const contentLength = Number(contentLengthHeader);

      if (!Number.isSafeInteger(contentLength) || contentLength < 0) {
        return jsonError(
          "Kích thước dữ liệu gửi lên không hợp lệ.",
          400,
          "INVALID_CONTENT_LENGTH",
        );
      }

      if (contentLength > MAX_REQUEST_SIZE) {
        return jsonError(
          "Tổng dung lượng dữ liệu gửi lên không được vượt quá 6 MB.",
          413,
          "REQUEST_TOO_LARGE",
        );
      }
    }

    let formData: FormData;

    try {
      formData = await request.formData();
    } catch {
      return jsonError(
        "Không thể đọc dữ liệu gửi lên. Vui lòng kiểm tra lại file và biểu mẫu.",
        400,
        "INVALID_FORM_DATA",
      );
    }

    for (const key of formData.keys()) {
      if (!ALLOWED_FIELDS.has(key)) {
        return jsonError(
          `Trường dữ liệu không được hỗ trợ: ${key}.`,
          400,
          "UNEXPECTED_FIELD",
        );
      }
    }

    const requiredFields = ["soDienThoai", "mauTheId", "anhMinhChung"];

    for (const field of requiredFields) {
      if (formData.getAll(field).length !== 1) {
        return jsonError(
          `Trường ${field} phải được cung cấp đúng một lần.`,
          400,
          "INVALID_FIELD_COUNT",
        );
      }
    }

    if (formData.getAll("ghiChu").length > 1) {
      return jsonError(
        "Ghi chú chỉ được cung cấp một lần.",
        400,
        "INVALID_FIELD_COUNT",
      );
    }

    const soDienThoai = formData.get("soDienThoai");
    const mauTheId = formData.get("mauTheId");
    const ghiChu = formData.get("ghiChu");
    const anhMinhChung = formData.get("anhMinhChung");

    if (typeof soDienThoai !== "string" || typeof mauTheId !== "string") {
      return jsonError(
        "Vui lòng cung cấp số điện thoại và mẫu thẻ.",
        400,
        "MISSING_REQUIRED_FIELDS",
      );
    }

    const phone = soDienThoai.trim();

    if (!isValidVietnamesePhone(phone)) {
      return jsonError(
        "Số điện thoại không đúng định dạng.",
        400,
        "INVALID_PHONE",
      );
    }

    const templateId = mauTheId.trim();

    if (!isValidUUID(templateId)) {
      return jsonError("Mẫu thẻ không hợp lệ.", 400, "INVALID_TEMPLATE_ID");
    }

    if (ghiChu !== null && typeof ghiChu !== "string") {
      return jsonError("Ghi chú không hợp lệ.", 400, "INVALID_NOTE");
    }

    const note = typeof ghiChu === "string" ? ghiChu.trim() : "";

    if (note.length > MAX_NOTE_LENGTH) {
      return jsonError(
        "Ghi chú không được vượt quá 2.000 ký tự.",
        400,
        "NOTE_TOO_LONG",
      );
    }

    if (typeof File === "undefined" || !(anhMinhChung instanceof File)) {
      return jsonError(
        "Vui lòng tải ảnh minh chứng kích hoạt thẻ.",
        400,
        "IMAGE_REQUIRED",
      );
    }

    if (anhMinhChung.size <= 0) {
      return jsonError(
        "Ảnh minh chứng không được để trống.",
        400,
        "EMPTY_IMAGE",
      );
    }

    if (anhMinhChung.size > MAX_IMAGE_SIZE) {
      return jsonError(
        "Ảnh minh chứng không được vượt quá 5 MB.",
        413,
        "IMAGE_TOO_LARGE",
      );
    }

    const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

    if (!allowedMimeTypes.has(anhMinhChung.type)) {
      return jsonError(
        "Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP.",
        415,
        "INVALID_IMAGE_TYPE",
      );
    }

    const result = await activateMemberCard({
      soDienThoai: phone,
      mauTheId: templateId,
      ghiChu: note || null,
      anhMinhChung,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Kích hoạt thẻ thành công.",
        data: result,
      },
      {
        status: 201,
        headers: NO_STORE_HEADERS,
      },
    );
  } catch (error) {
    if (error instanceof ActivateMemberCardError) {
      return jsonError(error.message, error.status, error.code);
    }

    console.error("[STAFF_MEMBER_CARD_ACTIVATION_ERROR]", error);

    return jsonError(
      "Không thể kích hoạt thẻ. Vui lòng thử lại.",
      500,
      "INTERNAL_SERVER_ERROR",
    );
  }
}
