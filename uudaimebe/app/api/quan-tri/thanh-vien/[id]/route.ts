import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";

import {
  getAdminMemberById,
  getAdminCardsByMemberId,
  updateAdminMember,
  setAdminMemberStatus,
} from "@/server/quan-tri";

import type { UpdateAdminMemberInput } from "@/server/quan-tri/thanh-vien/types";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ALLOWED_FIELDS = [
  "ho_ten",
  "email",
  "so_dien_thoai",
  "loai_thanh_vien",
  "ngay_du_sinh",
  "ngay_sinh_cua_be",
  "tinh_thanh_dang_song",
  "ghi_chu",
  "trang_thai",
] as const;

function isValidNullableString(value: unknown) {
  return value === null || typeof value === "string";
}

function validateMemberInput(body: unknown): {
  data: UpdateAdminMemberInput | null;
  message: string | null;
} {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      data: null,
      message: "Dữ liệu gửi lên không hợp lệ.",
    };
  }

  const input = body as Record<string, unknown>;
  const keys = Object.keys(input);

  if (keys.length === 0) {
    return {
      data: null,
      message: "Vui lòng cung cấp thông tin cần cập nhật.",
    };
  }

  const invalidField = keys.find(
    (key) => !ALLOWED_FIELDS.includes(key as (typeof ALLOWED_FIELDS)[number]),
  );

  if (invalidField) {
    return {
      data: null,
      message: `Trường dữ liệu không được phép cập nhật: ${invalidField}.`,
    };
  }

  if (
    input.ho_ten !== undefined &&
    (typeof input.ho_ten !== "string" || !input.ho_ten.trim())
  ) {
    return {
      data: null,
      message: "Họ tên không được để trống.",
    };
  }

  for (const field of [
    "email",
    "so_dien_thoai",
    "ngay_du_sinh",
    "ngay_sinh_cua_be",
    "tinh_thanh_dang_song",
    "ghi_chu",
  ]) {
    if (input[field] !== undefined && !isValidNullableString(input[field])) {
      return {
        data: null,
        message: `Dữ liệu trường ${field} không hợp lệ.`,
      };
    }
  }

  if (
    input.loai_thanh_vien !== undefined &&
    input.loai_thanh_vien !== "me_bau" &&
    input.loai_thanh_vien !== "me_bim"
  ) {
    return {
      data: null,
      message: "Loại thành viên không hợp lệ.",
    };
  }

  if (input.trang_thai !== undefined && typeof input.trang_thai !== "boolean") {
    return {
      data: null,
      message: "Trạng thái thành viên không hợp lệ.",
    };
  }

  return {
    data: input as UpdateAdminMemberInput,
    message: null,
  };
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
          message: "Mã thành viên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const member = await getAdminMemberById(id);

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy thành viên.",
        },
        { status: 404 },
      );
    }

    const cards = await getAdminCardsByMemberId(id);

    return NextResponse.json(
      {
        success: true,
        data: {
          member,
          cards,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN API - MEMBER DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải thông tin thành viên.",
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
          message: "Mã thành viên không hợp lệ.",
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

    const validation = validateMemberInput(body);

    if (!validation.data) {
      return NextResponse.json(
        {
          success: false,
          message: validation.message,
        },
        { status: 400 },
      );
    }

    const input = validation.data;

    if (
      Object.keys(input).length === 1 &&
      typeof input.trang_thai === "boolean"
    ) {
      await setAdminMemberStatus(id, input.trang_thai);
    } else {
      await updateAdminMember(id, input);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Cập nhật thông tin thành viên thành công.",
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

    if (message === "Không tìm thấy thành viên.") {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 404 },
      );
    }

    console.error("[ADMIN API - UPDATE MEMBER]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể cập nhật thông tin thành viên.",
      },
      { status: 500 },
    );
  }
}
