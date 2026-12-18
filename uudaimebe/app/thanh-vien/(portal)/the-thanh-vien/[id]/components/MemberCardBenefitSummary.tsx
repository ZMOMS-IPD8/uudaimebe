type Props = {
  totalQuantity: number;
  orderedQuantity: number;
  deliveredQuantity: number;
  remainingQuantity: number;
};

const numberFormat = new Intl.NumberFormat("vi-VN");

export default function MemberCardBenefitSummary({
  totalQuantity,
  orderedQuantity,
  deliveredQuantity,
  remainingQuantity,
}: Props) {
  const items = [
    {
      label: "Tổng số lượng",
      value: totalQuantity,
      color: "text-[#20212A]",
      background: "border-[#E7E7EC] bg-white",
    },
    {
      label: "Đã đặt",
      value: orderedQuantity,
      color: "text-[#3478D4]",
      background: "border-blue-100 bg-blue-50/50",
    },
    {
      label: "Đã giao",
      value: deliveredQuantity,
      color: "text-[#15966A]",
      background: "border-green-100 bg-green-50/50",
    },
    {
      label: "Còn lại",
      value: remainingQuantity,
      color: "text-[#D7407A]",
      background: "border-pink-100 bg-[#FFF7FA]",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className={`rounded-2xl border p-4 ${item.background}`}
        >
          <p className="text-xs text-[#9294A0]">{item.label}</p>

          <p className={`mt-2 text-2xl font-extrabold ${item.color}`}>
            {numberFormat.format(item.value)}
          </p>
        </div>
      ))}
    </div>
  );
}
