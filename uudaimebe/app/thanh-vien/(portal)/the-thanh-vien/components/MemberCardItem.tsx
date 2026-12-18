import Link from "next/link";

type MemberCard = {
  id: string;
  ten_the: string;
  anh_the: string | null;
  anh_bia: string | null;
  so_luong_quyen_loi: number;
  so_luong_san_pham_con_lai: number;
};

export default function MemberCardItem({ card }: { card: MemberCard }) {
  const image = card.anh_bia || card.anh_the;

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#E7E7EC] bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:border-pink-200 hover:shadow-lg hover:shadow-pink-100/50">
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-[#FFF0F5]">
        {image ? (
          <img
            src={image}
            alt={card.ten_the}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[#9294A0]">
            Chưa có hình ảnh thẻ
          </div>
        )}
      </div>

      <div className="space-y-4 px-2 pb-2 pt-4">
        <div>
          <h3 className="font-bold text-[#20212A]">{card.ten_the}</h3>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-[#FFF0F5] px-3 py-1.5 text-xs font-semibold text-[#D7407A]">
              {card.so_luong_quyen_loi} quyền lợi
            </span>

            <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
              Còn {card.so_luong_san_pham_con_lai} sản phẩm
            </span>
          </div>
        </div>

        <Link
          href={`/thanh-vien/the-thanh-vien/${card.id}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#C33169]"
        >
          Xem quyền lợi
          <span>→</span>
        </Link>
      </div>
    </article>
  );
}
