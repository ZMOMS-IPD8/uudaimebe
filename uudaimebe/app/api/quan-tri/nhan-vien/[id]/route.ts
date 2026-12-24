import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminStaffById,
  getAdminStaffMembers,
  updateAdminStaff,
} from "@/server/quan-tri";

import type { UpdateAdminStaffInput } from "@/server/quan-tri/nhan-vien/types";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ALLOWED_FIELDS = ["ho_ten", "email", "so_dien_thoai", "trang_thai"];

function validateInput(input: Record<string, unknown>): string | null {
  if (
    input.ho_ten !== undefined &&
    (typeof input.ho_ten !== "string" || !input.ho_ten.trim())
  ) {
    return "Họ tên nhân viên không được để trống.";
  }

  for (const field of ["email", "so_dien_thoai"]) {
    if (
      input[field] !== undefined &&
      input[field] !== null &&
      typeof input[field] !== "string"
    ) {
      return `Dữ liệu trường ${field} không hợp lệ.`;
    }
  }

  if (input.trang_thai !== undefined && typeof input.trang_thai !== "boolean") {
    return "Trạng thái nhân viên không hợp lệ.";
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
          message: "Mã nhân viên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const staff = await getAdminStaffById(id);

    if (!staff) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy nhân viên.",
        },
        { status: 404 },
      );
    }

    const members = await getAdminStaffMembers(id);

    return NextResponse.json(
      {
        success: true,
        data: {
          staff,
          members,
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
    console.error("[ADMIN API - STAFF DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải thông tin nhân viên.",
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
          message: "Mã nhân viên không hợp lệ.",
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
          message: "Dữ liệu nhân viên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;
    const keys = Object.keys(input);

    if (keys.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng cung cấp thông tin cần cập nhật.",
        },
        { status: 400 },
      );
    }

    const invalidField = keys.find((key) => !ALLOWED_FIELDS.includes(key));

    if (invalidField) {
      return NextResponse.json(
        {
          success: false,
          message: `Trường dữ liệu không được phép cập nhật: ${invalidField}.`,
        },
        { status: 400 },
      );
    }

    const validation = validateInput(input);

    if (validation) {
      return NextResponse.json(
        {
          success: false,
          message: validation,
        },
        { status: 400 },
      );
    }

    await updateAdminStaff(id, input as UpdateAdminStaffInput);

    return NextResponse.json(
      {
        success: true,
        message: "Cập nhật nhân viên thành công.",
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

    if (message === "Không tìm thấy nhân viên.") {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 404 },
      );
    }

    console.error("[ADMIN API - UPDATE STAFF]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể cập nhật thông tin nhân viên.",
      },
      { status: 500 },
    );
  }
}
