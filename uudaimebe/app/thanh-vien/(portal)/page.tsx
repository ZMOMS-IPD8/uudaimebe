import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentMember } from "@/server/thanh-vien/auth";
import { getMemberActivatedCards } from "@/server/thanh-vien/the-thanh-vien";

function formatNumber(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value);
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
      className="group flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[#F2E4EA] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-pink-200 hover:shadow-md sm:p-5"
    >
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-[#777987] sm:text-sm">
          {label}
        </p>

        <p className="mt-2 text-2xl font-extrabold leading-none text-[#20212A] sm:mt-3 sm:text-3xl">
          {formatNumber(value)}
        </p>

        <p className="mt-2 text-[10px] leading-4 text-[#9294A0] sm:text-xs">
          {description}
        </p>
      </div>

      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-xl text-[#D7407A] sm:h-12 sm:w-12 sm:text-2xl">
        {icon}
      </span>
    </Link>
  );
}

const QUICK_LINKS = [
  {
    title: "Thông tin cá nhân",
    description: "Xem và cập nhật hồ sơ thành viên",
    icon: "♙",
    href: "/thanh-vien/thong-tin-ca-nhan",
  },
  {
    title: "Thẻ thành viên",
    description: "Xem thẻ đã kích hoạt và quyền lợi",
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
    title: "Đơn giao hàng",
    description: "Theo dõi trạng thái và thông tin giao nhận quà tặng",
    icon: "♧",
    href: "/thanh-vien/don-giao-hang",
  },
];

function DashboardFallback() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-48 rounded-2xl bg-pink-100 sm:h-56" />

      <div className="space-y-4">
        <div className="h-6 w-48 rounded bg-gray-200" />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 rounded-2xl border border-pink-100 bg-white sm:h-36"
            />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="h-6 w-40 rounded bg-gray-200" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-20 rounded-2xl border border-pink-100 bg-white"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

async function MemberDashboardContent() {
  const member = await getCurrentMember();

  if (!member?.thanh_vien) {
    redirect("/thanh-vien/dang-nhap");
  }

  const cards = await getMemberActivatedCards();

  const totalCards = cards.length;

  const totalBenefits = cards.reduce(
    (total, card) => total + Number(card.so_luong_quyen_loi || 0),
    0,
  );

  const totalRemaining = cards.reduce(
    (total, card) => total + Number(card.so_luong_san_pham_con_lai || 0),
    0,
  );

  const displayName = member.ho_ten?.trim() || "Thành viên";

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#D7407A] via-[#E3548D] to-[#EE78A5] p-5 text-white shadow-sm sm:p-7 lg:p-8">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="text-[10px] font-bold tracking-[0.18em] text-pink-100 sm:text-xs">
              CỘNG ĐỒNG BẦU
            </p>

            <h1 className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl">
              Xin chào, {displayName}!
            </h1>

            <p className="mt-3 max-w-xl text-xs leading-6 text-pink-50 sm:text-sm sm:leading-7">
              Chào mừng bạn đến với không gian thành viên Cộng Đồng Bầu. Tại
              đây, bạn có thể quản lý thông tin cá nhân, xem thẻ thành viên đã
              được kích hoạt và theo dõi các quyền lợi dành cho mẹ và bé.
            </p>

            <Link
              href="/thanh-vien/the-thanh-vien"
              className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#D7407A] transition hover:bg-pink-50 sm:mt-6 sm:px-5 sm:text-sm"
            >
              Xem thẻ thành viên
              <span>→</span>
            </Link>
          </div>

          <form
            action="/api/thanh-vien/xac-thuc/dang-xuat"
            method="POST"
            className="relative z-10 shrink-0"
          >
            <button
              type="submit"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/15 px-4 py-2.5 text-xs font-semibold text-white shadow-sm backdrop-blur-sm transition hover:bg-white hover:text-[#D7407A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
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

        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[30px] border-white/10 sm:h-72 sm:w-72" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-44 w-44 rounded-full bg-white/10" />
      </section>

      <section className="min-w-0">
        <div className="mb-3 sm:mb-4">
          <h2 className="text-base font-extrabold text-[#20212A] sm:text-lg">
            Tổng quan quyền lợi
          </h2>

          <p className="mt-1 text-xs leading-5 text-[#9294A0] sm:text-sm">
            Thống kê các thẻ đã kích hoạt và quyền lợi hiện có của bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <SummaryCard
            label="Thẻ thành viên"
            value={totalCards}
            description="Thẻ đã được kích hoạt"
            icon="▤"
            href="/thanh-vien/the-thanh-vien"
          />

          <SummaryCard
            label="Tổng quyền lợi"
            value={totalBenefits}
            description="Tổng quyền lợi trên các thẻ"
            icon="♡"
            href="/thanh-vien/the-thanh-vien"
          />

          <SummaryCard
            label="Sản phẩm còn lại"
            value={totalRemaining}
            description="Số lượng sản phẩm chưa sử dụng"
            icon="♧"
            href="/thanh-vien/the-thanh-vien"
          />
        </div>
      </section>

      <section className="min-w-0">
        <div className="mb-3 sm:mb-4">
          <h2 className="text-base font-extrabold text-[#20212A] sm:text-lg">
            Truy cập nhanh
          </h2>

          <p className="mt-1 text-xs leading-5 text-[#9294A0] sm:text-sm">
            Các chức năng dành cho tài khoản thành viên.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex min-w-0 items-center gap-3 rounded-2xl border border-[#F2E4EA] bg-white p-3.5 transition hover:border-pink-200 hover:bg-[#FFFAFC] sm:gap-4 sm:p-4"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-xl text-[#D7407A] sm:h-12 sm:w-12 sm:text-2xl">
                {item.icon}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-[#20212A] sm:text-sm">
                  {item.title}
                </span>

                <span className="mt-1 block text-[10px] leading-4 text-[#9294A0] sm:text-xs sm:leading-5">
                  {item.description}
                </span>
              </span>

              <span className="shrink-0 text-base text-[#D7407A] transition group-hover:translate-x-1">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function MemberDashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <MemberDashboardContent />
    </Suspense>
  );
}
