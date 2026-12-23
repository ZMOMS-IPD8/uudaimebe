import MemberCardBenefitSummary from "./MemberCardBenefitSummary";

type Props = {
  totalQuantity: number;
  orderedQuantity: number;
  deliveredQuantity: number;
  remainingQuantity: number;
};

export default function MemberCardOverview({
  totalQuantity,
  orderedQuantity,
  deliveredQuantity,
  remainingQuantity,
}: Props) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-[#20212A]">
          Tổng quan quyền lợi
        </h2>

        <p className="mt-1 text-sm text-[#9294A0]">
          Thống kê số lượng sản phẩm được cấp và tình trạng sử dụng.
        </p>
      </div>

      <MemberCardBenefitSummary
        totalQuantity={totalQuantity}
        orderedQuantity={orderedQuantity}
        deliveredQuantity={deliveredQuantity}
        remainingQuantity={remainingQuantity}
      />
    </section>
  );
}
