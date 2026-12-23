type Props = {
  totalCards: number;
  totalBenefits: number;
  totalRemaining: number;
};

type SummaryItemProps = {
  label: string;
  value: number;
  description: string;
  className: string;
  valueClassName: string;
};

function SummaryItem({
  label,
  value,
  description,
  className,
  valueClassName,
}: SummaryItemProps) {
  return (
    <div className={`rounded-2xl border p-5 ${className}`}>
      <p className="text-sm">{label}</p>

      <p className={`mt-2 text-3xl font-extrabold ${valueClassName}`}>
        {new Intl.NumberFormat("vi-VN").format(value).padStart(2, "0")}
      </p>

      <p className="mt-1 text-xs">{description}</p>
    </div>
  );
}

export default function MemberCardSummary({
  totalCards,
  totalBenefits,
  totalRemaining,
}: Props) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <SummaryItem
        label="Tổng số thẻ"
        value={totalCards}
        description="Thẻ đã được kích hoạt"
        className="border-pink-100 bg-[#FFF7FA] text-[#927985]"
        valueClassName="text-[#49343D]"
      />

      <SummaryItem
        label="Tổng quyền lợi"
        value={totalBenefits}
        description="Sản phẩm thuộc các thẻ"
        className="border-blue-100 bg-blue-50/70 text-[#64809C]"
        valueClassName="text-[#3478D4]"
      />

      <SummaryItem
        label="Sản phẩm còn lại"
        value={totalRemaining}
        description="Số lượng quyền lợi chưa được sử dụng"
        className="border-green-100 bg-green-50/70 text-[#668B73]"
        valueClassName="text-[#15966A]"
      />
    </section>
  );
}
