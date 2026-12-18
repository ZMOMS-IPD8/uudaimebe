import { NextResponse, connection } from "next/server";

import {
  getActiveCardTemplates,
  ActivateMemberCardError,
} from "@/server/nhan-vien/kich-hoat-the";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function GET() {
  await connection();

  try {
    const templates = await getActiveCardTemplates();

    return NextResponse.json(
      {
        success: true,
        data: templates,
      },
      {
        status: 200,
        headers: NO_STORE_HEADERS,
      },
    );
  } catch (error) {
    if (error instanceof ActivateMemberCardError) {
      return NextResponse.json(
        {
          success: false,
          code: error.code,
          message: error.message,
        },
        {
          status: error.status,
          headers: NO_STORE_HEADERS,
        },
      );
    }

    console.error("[STAFF_CARD_TEMPLATES_GET_ERROR]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách mẫu thẻ.",
      },
      {
        status: 500,
        headers: NO_STORE_HEADERS,
      },
    );
  }
}
