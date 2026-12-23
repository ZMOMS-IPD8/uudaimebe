import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";

import { getCurrentMember } from "@/server/thanh-vien/auth";
import {
  getAvailableDeliveryProducts,
  MemberDeliveryOrderError,
} from "@/server/thanh-vien/don-giao-hang";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function GET(_request: NextRequest, context: RouteContext) {
  await connection();

  try {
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

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_CARD_ID",
          message: "Mã thẻ thành viên không hợp lệ.",
          data: null,
        },
        {
          status: 400,
          headers: NO_STORE_HEADERS,
        },
      );
    }

    const products = await getAvailableDeliveryProducts(id);

    return NextResponse.json(
      {
        success: true,
        code: "MEMBER_CARD_PRODUCTS_SUCCESS",
        message: "Lấy danh sách sản phẩm có thể nhận thành công.",
        data: products,
        meta: {
          total: products.length,
        },
      },
      {
        status: 200,
        headers: NO_STORE_HEADERS,
      },
    );
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof MemberDeliveryOrderError) {
      return NextResponse.json(
        {
          success: false,
          code: error.code,
          message: error.message,
          data: null,
        },
        {
          status: error.status,
          headers: NO_STORE_HEADERS,
        },
      );
    }

    console.error("[GET_MEMBER_CARD_PRODUCTS_ERROR]", error);

    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "Không thể lấy danh sách sản phẩm của thẻ.",
        data: null,
      },
      {
        status: 500,
        headers: NO_STORE_HEADERS,
      },
    );
  }
}
