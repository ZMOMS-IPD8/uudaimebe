import Link from "next/link";

const MEMBERSHIP_CARDS = [
  {
    id: "ZM001",
    name: "Thẻ thành viên ZMoms",
    code: "ZMOMS-2026-0001",
    activatedAt: "15/12/2026",
    expiry: "31/12/2027",
    status: "Đang hoạt động",
    color: "from-[#EC4899] to-[#BE185D]",
    benefits: ["Ưu đãi mẹ và bé", "Quà tặng thành viên", "Đặc quyền ZMoms"],
  },
  {
    id: "ZM002",
    name: "Thẻ ưu đãi mẹ và bé",
    code: "ZMOMS-2026-0002",
    activatedAt: "10/12/2026",
    expiry: "31/12/2027",
    status: "Đang hoạt động",
    color: "from-[#A78BFA] to-[#6D4BC3]",
    benefits: [
      "Ưu đãi sản phẩm",
      "Chương trình dành cho mẹ",
      "Quà tặng đặc biệt",
    ],
  },
];

export default function MembershipCardsPage() {
  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D7407A]">
            TÀI KHOẢN THÀNH VIÊN
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#49343D]">
            Thẻ thành viên của tôi
          </h1>
          <p className="mt-2 text-sm text-[#9A7D89]">
            Quản lý và theo dõi các thẻ thành viên đã được kích hoạt.
          </p>
        </div>

        <Link
          href="/mau-the-thanh-vien"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-pink-200 px-5 py-2.5 text-sm font-semibold text-[#D7407A] transition hover:bg-pink-50"
        >
          <span>＋</span>
          Tìm hiểu về thẻ
        </Link>
      </section>

      {/* Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-pink-100 bg-[#FFF7FA] p-5">
          <p className="text-sm text-[#927985]">Tổng số thẻ</p>
          <p className="mt-2 text-3xl font-extrabold text-[#49343D]">02</p>
          <p className="mt-1 text-xs text-[#A58B97]">Thẻ đã được cấp</p>
        </div>

        <div className="rounded-2xl border border-green-100 bg-green-50/70 p-5">
          <p className="text-sm text-[#668B73]">Đang hoạt động</p>
          <p className="mt-2 text-3xl font-extrabold text-[#27834A]">02</p>
          <p className="mt-1 text-xs text-[#668B73]">
            Có thể sử dụng quyền lợi
          </p>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-orange-50/70 p-5">
          <p className="text-sm text-[#A47B4D]">Sắp hết hạn</p>
          <p className="mt-2 text-3xl font-extrabold text-[#C17A26]">00</p>
          <p className="mt-1 text-xs text-[#A47B4D]">Cần gia hạn</p>
        </div>
      </section>

      {/* Card list */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-[#49343D]">
              Danh sách thẻ đã kích hoạt
            </h2>
            <p className="mt-1 text-xs text-[#A58B97]">
              Các thẻ thuộc tài khoản thành viên của bạn.
            </p>
          </div>

          <span className="rounded-full bg-[#FFF0F5] px-3 py-1.5 text-xs font-semibold text-[#D7407A]">
            02 thẻ
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {MEMBERSHIP_CARDS.map((card) => (
            <div
              key={card.id}
              className="overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition hover:shadow-lg hover:shadow-pink-100/50"
            >
              {/* Membership card */}
              <div
                className={`relative min-h-[220px] overflow-hidden bg-gradient-to-br ${card.color} p-6 text-white`}
              >
                <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full border-[28px] border-white/10" />
                <div className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-white/10" />

                <div className="relative z-10 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold tracking-[0.2em] text-white/80">
                      ZMOMS MEMBERSHIP
                    </p>
                    <p className="mt-1 text-[10px] text-white/70">
                      ĐẶC QUYỀN DÀNH RIÊNG CHO MẸ VÀ BÉ
                    </p>
                  </div>
                  <span className="text-3xl">♡</span>
                </div>

                <div className="relative z-10 mt-8">
                  <p className="text-xs text-white/75">THẺ THÀNH VIÊN</p>
                  <h3 className="mt-1 text-xl font-extrabold">{card.name}</h3>
                  <p className="mt-3 text-sm tracking-widest text-white/90">
                    {card.code}
                  </p>
                </div>

                <div className="relative z-10 mt-6 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] text-white/70">HIỆU LỰC ĐẾN</p>
                    <p className="mt-1 text-sm font-bold">{card.expiry}</p>
                  </div>

                  <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[10px] font-bold">
                    ✓ {card.status}
                  </span>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-[#A58B97]">Mã thẻ</p>
                    <p className="mt-1 break-all text-sm font-semibold text-[#49343D]">
                      {card.code}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#A58B97]">Ngày kích hoạt</p>
                    <p className="mt-1 text-sm font-semibold text-[#49343D]">
                      {card.activatedAt}
                    </p>
                  </div>
                </div>

                <div className="border-t border-pink-50 pt-4">
                  <p className="mb-2 text-xs font-bold text-[#745B67]">
                    Quyền lợi nổi bật
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {card.benefits.map((benefit) => (
                      <span
                        key={benefit}
                        className="rounded-full bg-[#FFF0F5] px-3 py-1.5 text-[11px] font-medium text-[#B83D70]"
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/thanh-vien/the-thanh-vien/${card.id}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#C33169]"
                >
                  Xem chi tiết thẻ
                  <span>→</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Note */}
      <section className="flex gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
        <span className="text-lg">ⓘ</span>
        <div>
          <p className="text-sm font-bold text-[#3D638C]">
            Lưu ý khi sử dụng thẻ
          </p>
          <p className="mt-1 text-xs leading-6 text-[#64809C]">
            Vui lòng kiểm tra thời hạn và trạng thái thẻ trước khi sử dụng các
            quyền lợi. Mỗi thẻ có thể áp dụng các chương trình ưu đãi khác nhau.
          </p>
        </div>
      </section>
    </div>
  );
}
