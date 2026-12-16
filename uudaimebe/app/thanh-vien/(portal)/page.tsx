import Link from "next/link";

const MEMBER_STATS = [
  {
    label: "Thẻ thành viên",
    value: "02",
    description: "Thẻ đã kích hoạt",
    icon: "▤",
    href: "/thanh-vien/the-thanh-vien",
  },
  {
    label: "Quà tặng",
    value: "03",
    description: "Quà đang chờ nhận",
    icon: "♧",
    href: "/thanh-vien/van-chuyen",
  },
  {
    label: "Lớp tiền sản",
    value: "01",
    description: "Lớp đang đăng ký",
    icon: "♡",
    href: "/thanh-vien/lop-tien-san",
  },
];

const ACTIVATED_CARDS = [
  {
    id: "ZM001",
    name: "Thẻ thành viên ZMoms",
    code: "ZMOMS-2026-0001",
    status: "Đang hoạt động",
    expiry: "31/12/2027",
    color: "from-[#E94F91] to-[#C92D70]",
  },
  {
    id: "ZM002",
    name: "Thẻ ưu đãi mẹ và bé",
    code: "ZMOMS-2026-0002",
    status: "Đang hoạt động",
    expiry: "31/12/2027",
    color: "from-[#8B6BCB] to-[#6446A5]",
  },
];

const QUICK_LINKS = [
  {
    title: "Thông tin cá nhân",
    description: "Cập nhật hồ sơ thành viên",
    icon: "♙",
    href: "/thanh-vien/thong-tin-ca-nhan",
  },
  {
    title: "Thẻ thành viên",
    description: "Xem thẻ và quyền lợi",
    icon: "▤",
    href: "/thanh-vien/the-thanh-vien",
  },
  {
    title: "Quà tặng & vận chuyển",
    description: "Theo dõi tình trạng quà",
    icon: "♧",
    href: "/thanh-vien/van-chuyen",
  },
  {
    title: "Lớp tiền sản",
    description: "Khám phá các lớp học",
    icon: "♡",
    href: "/thanh-vien/lop-tien-san",
  },
];

export default function MemberDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#D7407A] to-[#EE78A5] p-6 text-white sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-pink-100">
              KHU VỰC THÀNH VIÊN ZMOMS
            </p>

            <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Chào mừng bạn đến với Ưu Đãi Mẹ Bé!
            </h2>

            <p className="mt-3 text-sm leading-6 text-pink-50 sm:text-base">
              Khám phá các đặc quyền, nhận quà tặng và đồng hành cùng ZMoms trên
              hành trình chăm sóc mẹ và bé.
            </p>

            <Link
              href="/thanh-vien/the-thanh-vien"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#D7407A] transition hover:bg-pink-50"
            >
              Khám phá quyền lợi
              <span>→</span>
            </Link>
          </div>

          {/* Logout */}
          <form
            action="/api/thanh-vien/xac-thuc/dang-xuat"
            method="POST"
            className="shrink-0"
          >
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition hover:border-white hover:bg-white hover:text-[#D7407A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#D7407A]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="M16 17l5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
              Đăng xuất
            </button>
          </form>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border-[35px] border-white/10" />

        <div className="pointer-events-none absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-white/10" />
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-extrabold text-[#49343D]">
            Tổng quan quyền lợi
          </h2>

          <p className="mt-1 text-sm text-[#9A7D89]">
            Theo dõi các quyền lợi thành viên của bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {MEMBER_STATS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group rounded-2xl border border-pink-100 bg-white p-5 transition hover:-translate-y-1 hover:border-pink-200 hover:shadow-lg hover:shadow-pink-100/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#927985]">
                  {item.label}
                </span>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0F5] text-xl text-[#D7407A]">
                  {item.icon}
                </span>
              </div>

              <p className="mt-4 text-3xl font-extrabold text-[#49343D]">
                {item.value}
              </p>

              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-[#A58B97]">
                  {item.description}
                </span>

                <span className="text-sm text-[#D7407A] transition group-hover:translate-x-1">
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Membership cards */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#49343D]">
              Thẻ thành viên của tôi
            </h2>

            <p className="mt-1 text-sm text-[#9A7D89]">
              Các thẻ đã được kích hoạt.
            </p>
          </div>

          <Link
            href="/thanh-vien/the-thanh-vien"
            className="shrink-0 text-sm font-semibold text-[#D7407A] hover:underline"
          >
            Xem tất cả →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {ACTIVATED_CARDS.map((card) => (
            <Link
              key={card.id}
              href={`/thanh-vien/the-thanh-vien/${card.id}`}
              className="group overflow-hidden rounded-2xl border border-pink-100 bg-white p-3 transition hover:shadow-lg hover:shadow-pink-100/50"
            >
              <div
                className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${card.color} p-5 text-white`}
              >
                <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full border-[20px] border-white/10" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-widest text-white/80">
                      ZMOMS MEMBERSHIP
                    </span>

                    <span className="text-xl">♡</span>
                  </div>

                  <h3 className="mt-8 text-lg font-extrabold">{card.name}</h3>

                  <p className="mt-2 text-xs tracking-wider text-white/80">
                    {card.code}
                  </p>

                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] text-white/70">HIỆU LỰC ĐẾN</p>

                      <p className="mt-1 text-sm font-bold">{card.expiry}</p>
                    </div>

                    <span className="rounded-full bg-white/20 px-3 py-1.5 text-[10px] font-bold">
                      {card.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between px-2 py-3">
                <span className="text-xs text-[#9A7D89]">
                  Mã thẻ: {card.code}
                </span>

                <span className="text-sm font-semibold text-[#D7407A] group-hover:translate-x-1">
                  Chi tiết →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick links */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-extrabold text-[#49343D]">
            Truy cập nhanh
          </h2>

          <p className="mt-1 text-sm text-[#9A7D89]">
            Các chức năng dành cho thành viên.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-4 rounded-2xl border border-pink-100 bg-white p-4 transition hover:border-pink-200 hover:bg-[#FFFAFC]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-2xl text-[#D7407A]">
                {item.icon}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-bold text-[#49343D]">
                  {item.title}
                </span>

                <span className="mt-1 block text-xs text-[#9A7D89]">
                  {item.description}
                </span>
              </span>

              <span className="text-lg text-[#D7407A] transition group-hover:translate-x-1">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
