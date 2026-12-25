import { connection } from "next/server";
import { notFound, unstable_rethrow } from "next/navigation";

import {
  getMemberDeliveryOrderDetail,
  MemberDeliveryOrderError,
} from "@/server/thanh-vien/don-giao-hang";

import OrderDetailUI from "./OrderDetailUI";

type Props = {
  params: Promise<{
    maDon: string;
  }>;
};

export default async function OrderDetailContent({ params }: Props) {
  await connection();

  const { maDon } = await params;

  try {
    const order = await getMemberDeliveryOrderDetail(maDon);

    return <OrderDetailUI order={order} />;
  } catch (error) {
    unstable_rethrow(error);

    if (
      error instanceof MemberDeliveryOrderError &&
      error.code === "ORDER_NOT_FOUND"
    ) {
      notFound();
    }

    throw error;
  }
}
