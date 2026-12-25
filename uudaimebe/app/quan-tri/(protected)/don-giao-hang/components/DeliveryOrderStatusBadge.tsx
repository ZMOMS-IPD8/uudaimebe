import type { DeliveryOrderStatus } from "./delivery-order-types";
import {
  getDeliveryStatusLabel,
  getDeliveryStatusStyle,
} from "./delivery-order-utils";

type Props = {
  status: DeliveryOrderStatus;
};

export default function DeliveryOrderStatusBadge({ status }: Props) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getDeliveryStatusStyle(status)}`}
    >
      {getDeliveryStatusLabel(status)}
    </span>
  );
}
