import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentMember } from "@/server/thanh-vien/auth";
import { getMemberActivatedCards } from "@/server/thanh-vien/the-thanh-vien";

function formatNumber(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value);
}

function formatDate(value: string | Date | null) {
  if (!value) return "Chưa cập nhật";

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "Chưa cập nhật";

  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = date.getUTCFullYear();

  return `${day}/${month}/${year}`;
}

function SummaryCard({
  label,
  value,
  description,
  icon,
  href,
}: {
  label: string;
  value: number;
  description: string;
  icon: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-[#F2E4EA] bg-white p-5 transition hover:-translate-y-1 hover:border-pink-200 hover:shadow-lg hover:shadow-pink-100/50"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-[#656775]">{label}</span>

        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF0F5] text-xl text-[#D7407A]">
          {icon}
        </span>
      </div>

      <p className="mt-4 text-3xl font-extrabold text-[#20212A]">
        {formatNumber(value).padStart(2, "0")}
      </p>

      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs text-[#9294A0]">{description}</span>

        <span className="text-sm text-[#D7407A] transition group-hover:translate-x-1">
          →
        </span>
      </div>
    </Link>
  );
}

const QUICK_LINKS = [
  {
    title: "Thông tin cá nhân",
    description: "Xem thông tin hồ sơ thành viên",
    icon: "♙",
    href: "/thanh-vien/thong-tin-ca-nhan",
  },
  {
    title: "Thẻ thành viên",
    description: "Xem thẻ và quyền lợi được hưởng",
    icon: "▤",
    href: "/thanh-vien/the-thanh-vien",
  },
  {
    title: "Địa chỉ giao hàng",
    description: "Quản lý địa chỉ nhận quà",
    icon: "⌖",
    href: "/thanh-vien/dia-chi",
  },
  {
    title: "Quà tặng và vận chuyển",
    description: "Theo dõi đơn hàng và tình trạng giao quà",
    icon: "♧",
    href: "/thanh-vien/van-chuyen",
  },
];

export default async function MemberDashboardPage() {
  const member = await getCurrentMember();

  if (!member?.thanh_vien) {
    redirect("/thanh-vien/dang-nhap");
  }

  const cards = await getMemberActivatedCards();

  const totalCards = cards.length;

  const totalBenefits = cards.reduce(
    (total, card) => total + card.so_luong_quyen_loi,
    0,
  );

  const totalRemaining = cards.reduce(
    (total, card) => total + card.so_luong_san_pham_con_lai,
    0,
  );

  const displayName = member.ho_ten?.trim() || "Thành viên";

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#D7407A] to-[#EE78A5] p-6 text-white shadow-sm sm:p-8">
        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-wider text-pink-100">
              CỘNG ĐỒNG BẦU
            </p>

            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Xin chào, {displayName}!
            </h1>

            <p className="mt-3 text-sm leading-6 text-pink-50 sm:text-base">
              Chào mừng bạn đến với khu vực thành viên Ưu Đãi Mẹ Bé. Khám phá
              quyền lợi, quản lý thẻ thành viên và theo dõi hành trình nhận quà
              dành cho mẹ và bé.
            </p>

            <Link
              href="/thanh-vien/the-thanh-vien"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#D7407A] transition hover:bg-pink-50"
            >
              Khám phá quyền lợi
              <span>→</span>
            </Link>
          </div>

          <form
            action="/api/thanh-vien/xac-thuc/dang-xuat"
            method="POST"
            className="shrink-0"
          >
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition hover:border-white hover:bg-white hover:text-[#D7407A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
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
          <h2 className="text-lg font-extrabold text-[#20212A]">
            Tổng quan quyền lợi
          </h2>

          <p className="mt-1 text-sm text-[#9294A0]">
            Thống kê thẻ và quyền lợi hiện có trong tài khoản của bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Thẻ thành viên"
            value={totalCards}
            description="Thẻ đã được kích hoạt"
            icon="▤"
            href="/thanh-vien/the-thanh-vien"
          />

          <SummaryCard
            label="Quyền lợi"
            value={totalBenefits}
            description="Sản phẩm thuộc các thẻ"
            icon="♡"
            href="/thanh-vien/the-thanh-vien"
          />

          <SummaryCard
            label="Sản phẩm còn lại"
            value={totalRemaining}
            description="Số lượng chưa sử dụng"
            icon="♧"
            href="/thanh-vien/the-thanh-vien"
          />
        </div>
      </section>

      {/* Activated cards */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#20212A]">
              Thẻ thành viên của tôi
            </h2>

            <p className="mt-1 text-sm text-[#9294A0]">
              Các thẻ đã được kích hoạt trong tài khoản.
            </p>
          </div>

          <Link
            href="/thanh-vien/the-thanh-vien"
            className="shrink-0 text-sm font-semibold text-[#D7407A] hover:underline"
          >
            Xem tất cả →
          </Link>
        </div>

        {cards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-pink-200 bg-[#FFF9FB] px-5 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0F5] text-2xl text-[#D7407A]">
              ♡
            </div>

            <h3 className="mt-4 font-bold text-[#49343D]">
              Bạn chưa có thẻ thành viên
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#9294A0]">
              Thẻ sẽ xuất hiện tại đây sau khi được nhân viên kích hoạt thành
              công.
            </p>

            <Link
              href="/mau-the-thanh-vien"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#D7407A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#C33169]"
            >
              Tìm hiểu về thẻ
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {cards.slice(0, 4).map((card) => (
              <Link
                key={card.id}
                href={`/thanh-vien/the-thanh-vien/${card.id}`}
                className="group overflow-hidden rounded-2xl border border-[#E7E7EC] bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:border-pink-200 hover:shadow-lg hover:shadow-pink-100/50"
              >
                <div className="relative min-h-[190px] overflow-hidden rounded-xl bg-gradient-to-br from-[#E94F91] to-[#C92D70]">
                  {card.anh_bia || card.anh_the ? (
                    <img
                      src={card.anh_bia || card.anh_the || ""}
                      alt={card.ten_the}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full border-[20px] border-white/10" />
                      <div className="pointer-events-none absolute -bottom-16 -left-8 h-36 w-36 rounded-full bg-white/10" />
                    </>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-black/10" />

                  <div className="relative z-10 flex min-h-[190px] flex-col justify-between p-5 text-white">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold tracking-[0.2em] text-white/90">
                          CỘNG ĐỒNG BẦU
                        </p>

                        <p className="mt-1 text-[10px] text-white/75">
                          ĐẶC QUYỀN DÀNH RIÊNG CHO MẸ VÀ BÉ
                        </p>
                      </div>

                      <span className="text-2xl">♡</span>
                    </div>

                    <div>
                      <h3 className="text-lg font-extrabold">{card.ten_the}</h3>

                      <p className="mt-2 text-xs text-white/85">
                        Kích hoạt ngày {formatDate(card.ngay_kich_hoat)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[10px] font-bold">
                        ✓ Đã kích hoạt
                      </span>

                      <span className="text-xs font-semibold text-white">
                        {formatNumber(card.so_luong_san_pham_con_lai)} sản phẩm
                        còn lại
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 px-2 py-3">
                  <span className="text-xs text-[#9294A0]">
                    {formatNumber(card.so_luong_quyen_loi)} quyền lợi
                  </span>

                  <span className="text-sm font-semibold text-[#D7407A] transition group-hover:translate-x-1">
                    Chi tiết →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Quick links */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-extrabold text-[#20212A]">
            Truy cập nhanh
          </h2>

          <p className="mt-1 text-sm text-[#9294A0]">
            Các chức năng dành cho tài khoản thành viên.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-4 rounded-2xl border border-[#F2E4EA] bg-white p-4 transition hover:border-pink-200 hover:bg-[#FFFAFC]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-2xl text-[#D7407A]">
                {item.icon}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-bold text-[#20212A]">
                  {item.title}
                </span>

                <span className="mt-1 block text-xs text-[#9294A0]">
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
