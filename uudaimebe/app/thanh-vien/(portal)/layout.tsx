import type { ReactNode } from "react";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { HomeHeader, HomeFooter } from "@/components/shared/HomeHeaderFooter";
import { getCurrentMember } from "@/server/thanh-vien/auth";

const MEMBER_NAVIGATION = [
  {
    label: "Tổng quan",
    href: "/thanh-vien",
    icon: "⌂",
  },
  {
    label: "Thông tin cá nhân",
    href: "/thanh-vien/thong-tin-ca-nhan",
    icon: "♙",
  },
  {
    label: "Thẻ thành viên",
    href: "/thanh-vien/the-thanh-vien",
    icon: "▤",
  },
  {
    label: "Đơn giao hàng",
    href: "/thanh-vien/don-giao-hang",
    icon: "♧",
  },
  {
    label: "Lớp tiền sản",
    href: "/thanh-vien/lop-tien-san",
    icon: "♡",
  },
];

type MemberLayoutProps = {
  children: ReactNode;
};

function MemberLayoutFallback() {
  return (
    <div className="min-h-screen bg-[#FFF7FA]">
      <div className="h-[68px] animate-pulse border-b border-pink-100 bg-white" />

      <main className="mx-auto max-w-[1440px] px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-5 h-4 w-48 animate-pulse rounded bg-pink-100" />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-6">
          <div className="h-20 animate-pulse rounded-2xl bg-white lg:h-80" />
          <div className="min-h-[400px] animate-pulse rounded-2xl bg-white" />
        </div>
      </main>
    </div>
  );
}

async function MemberLayoutContent({ children }: MemberLayoutProps) {
  const member = await getCurrentMember();

  if (!member?.thanh_vien) {
    redirect("/thanh-vien/dang-nhap");
  }

  const memberName = member.ho_ten?.trim() || "Thành viên";
  const memberInitial = memberName.charAt(0).toUpperCase() || "T";

  return (
    <div className="min-h-screen bg-[#FFF7FA]">
      <HomeHeader />

      <main className="mx-auto min-h-[650px] w-full max-w-[1440px] px-3 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-9">
        <div className="mb-4 sm:mb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B28A9B] sm:text-xs">
            ƯU ĐÃI MẸ BÉ / KHU VỰC THÀNH VIÊN
          </p>
          <p className="mt-1 text-xs text-[#9A7D89] sm:text-sm">
            Quản lý tài khoản và quyền lợi thành viên của bạn.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-6">
          <aside className="min-w-0 overflow-hidden rounded-2xl border border-[#F2E4EA] bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-pink-100 bg-gradient-to-r from-[#FFF0F5] to-white p-4 sm:p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FCE1EC] text-lg font-extrabold text-[#D7407A] sm:h-12 sm:w-12">
                {memberInitial}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#49343D] sm:text-base">
                  {memberName}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#D7407A] sm:text-xs">
                  Thành viên Cộng Đồng Bầu
                </p>
              </div>
            </div>

            <nav className="p-2.5 sm:p-3">
              <p className="mb-2 hidden px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#B99BA8] lg:block">
                Tài khoản của tôi
              </p>

              <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {MEMBER_NAVIGATION.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={
                      item.href === "/thanh-vien" ? "page" : undefined
                    }
                    className={`flex min-h-10 shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:text-sm lg:w-full ${
                      item.href === "/thanh-vien"
                        ? "bg-[#FFF0F5] text-[#D7407A]"
                        : "text-[#745B67] hover:bg-[#FFF0F5] hover:text-[#D7407A]"
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF0F5] text-base text-[#D7407A]">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </nav>

            <div className="hidden border-t border-pink-100 p-3 lg:block">
              <Link
                href="/"
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#9A7D89] transition hover:bg-[#FFF7FA] hover:text-[#D7407A]"
              >
                <span>←</span>
                <span>Quay về trang chủ</span>
              </Link>
            </div>
          </aside>

          <section className="min-w-0">{children}</section>
        </div>

        <div className="mt-4 lg:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-1 py-2 text-xs font-medium text-[#9A7D89] hover:text-[#D7407A]"
          >
            <span>←</span>
            Quay về trang chủ
          </Link>
        </div>
      </main>

      <HomeFooter />
    </div>
  );
}

export default function MemberLayout({ children }: MemberLayoutProps) {
  return (
    <Suspense fallback={<MemberLayoutFallback />}>
      <MemberLayoutContent>{children}</MemberLayoutContent>
    </Suspense>
  );
}
