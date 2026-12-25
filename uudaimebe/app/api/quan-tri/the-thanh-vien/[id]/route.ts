import { connection } from "next/server";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  getAdminMemberCardById,
  cancelAdminMemberCard,
} from "@/server/quan-tri";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const MAX_REASON_LENGTH = 1000;

export async function GET(_request: Request, { params }: RouteContext) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) return error;

  try {
    const { id } = await params;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Mã thẻ thành viên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const card = await getAdminMemberCardById(id);

    if (!card) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy thẻ thành viên.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: card,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[ADMIN API - MEMBER CARD DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải thông tin thẻ thành viên.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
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
        {
          success: false,
          message: "Mã thẻ thành viên không hợp lệ.",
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

    if (Object.keys(input).length !== 1 || typeof input.reason !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu hủy thẻ không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const reason = input.reason.trim();

    if (!reason) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng nhập lý do hủy thẻ.",
        },
        { status: 400 },
      );
    }

    if (reason.length > MAX_REASON_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          message: "Lý do hủy thẻ không được vượt quá 1.000 ký tự.",
        },
        { status: 400 },
      );
    }

    await cancelAdminMemberCard(id, reason);

    return NextResponse.json(
      {
        success: true,
        message: "Hủy thẻ thành viên thành công.",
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

    if (message === "Không tìm thấy thẻ thành viên.") {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 404 },
      );
    }

    if (message === "Thẻ đã được hủy trước đó.") {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 409 },
      );
    }

    if (
      message === "Vui lòng nhập lý do hủy thẻ." ||
      message === "Lý do hủy không được vượt quá 1.000 ký tự."
    ) {
      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 400 },
      );
    }

    console.error("[ADMIN API - CANCEL MEMBER CARD]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể hủy thẻ thành viên.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
