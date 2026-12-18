import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";

import { getCurrentMember } from "@/server/thanh-vien/auth";
import { getMemberActivatedCardDetail } from "@/server/thanh-vien/the-thanh-vien";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    await connection();

    const member = await getCurrentMember();

    if (!member?.thanh_vien) {
      return NextResponse.json(
        {
          success: false,
          code: "UNAUTHENTICATED",
          message: "Vui lòng đăng nhập tài khoản thành viên.",
          data: null,
        },
        {
          status: 401,
          headers: NO_STORE_HEADERS,
        },
      );
    }

    const { id } = await context.params;

    const card = await getMemberActivatedCardDetail(id);

    if (!card) {
      return NextResponse.json(
        {
          success: false,
          code: "MEMBER_CARD_NOT_FOUND",
          message: "Không tìm thấy thẻ hoặc bạn không có quyền xem thẻ này.",
          data: null,
        },
        {
          status: 404,
          headers: NO_STORE_HEADERS,
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        code: "MEMBER_CARD_DETAIL_SUCCESS",
        message: "Lấy chi tiết thẻ thành công.",
        data: card,
      },
      {
        status: 200,
        headers: NO_STORE_HEADERS,
      },
    );
  } catch (error) {
    unstable_rethrow(error);

    console.error("[GET_MEMBER_CARD_DETAIL_ERROR]", error);

    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "Không thể lấy thông tin chi tiết thẻ.",
        data: null,
      },
      {
        status: 500,
        headers: NO_STORE_HEADERS,
      },
    );
  }
}
