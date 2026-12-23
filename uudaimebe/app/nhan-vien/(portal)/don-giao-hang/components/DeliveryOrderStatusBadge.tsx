import { DELIVERY_STATUSES } from "./types";

type Props = {
  status: string;
};

export default function DeliveryOrderStatusBadge({ status }: Props) {
  const item = DELIVERY_STATUSES.find((option) => option.value === status);

  return (
    <span
      className={`inline-flex h-7 w-[132px] items-center justify-center whitespace-nowrap rounded-full px-2 text-xs font-semibold ring-1 ring-inset ${
        item?.style ?? "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      {item?.label ?? status ?? "Không xác định"}
    </span>
  );
}
