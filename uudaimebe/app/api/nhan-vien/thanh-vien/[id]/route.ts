import { NextRequest, NextResponse } from "next/server";
import { getMemberDetail, StaffAuthError } from "@/server/nhan-vien";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        id,
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "ID thành viên không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const member = await getMemberDetail(id);

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Không tìm thấy thành viên hoặc bạn không có quyền truy cập.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: member,
    });
  } catch (error) {
    if (error instanceof StaffAuthError) {
      return NextResponse.json(
        {
          success: false,
          message: "Bạn không có quyền thực hiện thao tác này.",
        },
        { status: 401 },
      );
    }

    console.error("[GET_MEMBER_DETAIL]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải thông tin thành viên.",
      },
      { status: 500 },
    );
  }
}
