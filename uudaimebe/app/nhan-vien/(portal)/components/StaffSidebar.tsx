"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuGroups = [
  {
    title: "TỔNG QUAN",
    items: [
      {
        label: "Trang chủ",
        href: "/nhan-vien",
        icon: "⌂",
      },
    ],
  },
  {
    title: "QUẢN LÝ",
    items: [
      {
        label: "Thành viên",
        href: "/nhan-vien/thanh-vien",
        icon: "♙",
      },
      {
        label: "Đơn giao hàng",
        href: "/nhan-vien/don-giao-hang",
        icon: "▤",
      },
      {
        label: "Giao hàng",
        href: "/nhan-vien/giao-hang",
        icon: "⇢",
      },
    ],
  },
];

export default function StaffSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-[260px] shrink-0 flex-col border-r border-border bg-sidebar">
      {/* Brand */}
      <div className="flex h-[68px] shrink-0 items-center gap-3 border-b border-border px-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white p-1.5">
          <Image
            src="/logo-cdb.png"
            alt="Logo Cộng Đồng Bầu"
            width={40}
            height={40}
            priority
            className="h-full w-full object-contain"
          />
        </div>

        <div className="min-w-0">
          <p className="truncate text-[14px] font-extrabold tracking-wide text-foreground">
            CỘNG ĐỒNG BẦU
          </p>

          <p className="mt-0.5 text-[10px] font-bold tracking-[0.12em] text-primary">
            ƯU ĐÃI MẸ BÉ
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Điều hướng khu vực nhân viên"
        className="flex-1 space-y-7 overflow-y-auto px-4 py-7"
      >
        {menuGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-text-muted">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const active =
                  item.href === "/nhan-vien"
                    ? pathname === item.href
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                      active
                        ? "bg-primary-light text-primary"
                        : "text-text-secondary hover:bg-background-secondary hover:text-primary"
                    }`}
                  >
                    {/* Active indicator */}
                    {active && (
                      <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-primary" />
                    )}

                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center text-xl transition-colors ${
                        active
                          ? "text-primary"
                          : "text-text-muted group-hover:text-primary"
                      }`}
                    >
                      {item.icon}
                    </span>

                    <span className="min-w-0 flex-1">{item.label}</span>

                    {active && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Support */}
      <div className="shrink-0 border-t border-border p-5">
        <div className="rounded-2xl border border-primary/10 bg-primary-soft p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-light text-sm text-primary">
              ?
            </span>

            <p className="text-xs font-bold text-foreground">Cần hỗ trợ?</p>
          </div>

          <p className="mt-2 text-xs leading-5 text-text-secondary">
            Liên hệ quản trị viên chương trình nếu bạn gặp vấn đề khi sử dụng hệ
            thống.
          </p>
        </div>

        <div className="mt-5 flex items-center justify-center gap-2">
          <Image
            src="/logo-cdb.png"
            alt="Cộng Đồng Bầu"
            width={18}
            height={18}
            className="h-[18px] w-[18px] object-contain"
          />

          <p className="text-[10px] font-medium text-text-muted">
            Ưu Đãi Mẹ Bé · 2026
          </p>
        </div>
      </div>
    </aside>
  );
}
