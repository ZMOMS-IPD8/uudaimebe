import { NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";

import { getCurrentMember } from "@/server/thanh-vien/auth";
import { getMemberActivatedCards } from "@/server/thanh-vien/the-thanh-vien";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function GET() {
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

    const cards = await getMemberActivatedCards();

    return NextResponse.json(
      {
        success: true,
        code: "MEMBER_CARDS_SUCCESS",
        message: "Lấy danh sách thẻ thành công.",
        data: cards,
        meta: {
          total: cards.length,
        },
      },
      {
        status: 200,
        headers: NO_STORE_HEADERS,
      },
    );
  } catch (error) {
    unstable_rethrow(error);

    console.error("[GET_MEMBER_CARDS_ERROR]", error);

    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "Không thể lấy danh sách thẻ thành viên.",
        data: null,
      },
      {
        status: 500,
        headers: NO_STORE_HEADERS,
      },
    );
  }
}
