"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navigationGroups = [
  {
    title: "TỔNG QUAN",
    items: [
      {
        label: "Tổng quan hệ thống",
        href: "/quan-tri",
        icon: "layout-dashboard",
      },
      {
        label: "Báo cáo",
        href: "/quan-tri/bao-cao",
        icon: "chart-no-axes-combined",
      },
    ],
  },
  {
    title: "QUẢN LÝ DỮ LIỆU",
    items: [
      {
        label: "Thành viên",
        href: "/quan-tri/thanh-vien",
        icon: "users",
      },
      {
        label: "Thẻ thành viên",
        href: "/quan-tri/the-thanh-vien",
        icon: "credit-card",
      },
      {
        label: "Mẫu thẻ thành viên",
        href: "/quan-tri/mau-the-thanh-vien",
        icon: "gallery-vertical",
      },
      {
        label: "Quyền lợi thẻ",
        href: "/quan-tri/quyen-loi-the",
        icon: "gift",
      },
      {
        label: "Sản phẩm",
        href: "/quan-tri/san-pham",
        icon: "package",
      },
    ],
  },
  {
    title: "VẬN HÀNH",
    items: [
      {
        label: "Đơn giao hàng",
        href: "/quan-tri/don-giao-hang",
        icon: "shopping-bag",
      },
      {
        label: "Giao hàng",
        href: "/quan-tri/giao-hang",
        icon: "truck",
      },
      {
        label: "Nhân viên",
        href: "/quan-tri/nhan-vien",
        icon: "user-round-cog",
      },
    ],
  },
  {
    title: "HỆ THỐNG",
    items: [
      {
        label: "Nhật ký hệ thống",
        href: "/quan-tri/nhat-ky-he-thong",
        icon: "history",
      },
    ],
  },
];

function MenuIcon({ name }: { name: string }) {
  const commonProps = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const icons: Record<string, React.ReactNode> = {
    "layout-dashboard": (
      <>
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </>
    ),
    "chart-no-axes-combined": (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 14 4-4 4 3 6-7" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    "credit-card": (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
        <path d="M6 15h3" />
      </>
    ),
    "gallery-vertical": (
      <>
        <rect x="6" y="3" width="12" height="18" rx="2" />
        <path d="M10 7h4M10 11h4M10 15h4" />
      </>
    ),
    gift: (
      <>
        <rect x="3" y="8" width="18" height="13" rx="1" />
        <path d="M12 8v13M3 12h18M12 8H7.5a2.5 2.5 0 1 1 2.5-2.5V8Zm0 0h4.5A2.5 2.5 0 1 0 14 5.5V8Z" />
      </>
    ),
    package: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="M3 8v8l9 5 9-5V8M12 13v8" />
      </>
    ),
    "shopping-bag": (
      <>
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </>
    ),
    truck: (
      <>
        <path d="M3 6h11v12H3zM14 10h4l3 4v4h-7z" />
        <circle cx="7.5" cy="18" r="2" />
        <circle cx="17.5" cy="18" r="2" />
      </>
    ),
    "user-round-cog": (
      <>
        <circle cx="10" cy="8" r="4" />
        <path d="M3 21v-2a7 7 0 0 1 10-6.32" />
        <path d="m19.4 15.4.2.3 1.3.2v1.8l-1.3.2-.2.3.7 1.1-1.3 1.3-1.1-.7-.3.2-.2 1.3h-1.8l-.2-1.3-.3-.2-1.1.7-1.3-1.3.7-1.1-.2-.3-1.3-.2v-1.8l1.3-.2.2-.3-.7-1.1 1.3-1.3 1.1.7.3-.2.2-1.3h1.8l.2 1.3.3.2 1.1-.7 1.3 1.3-.7 1.1Z" />
        <circle cx="15.6" cy="16.8" r="1.5" />
      </>
    ),
    history: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5M12 7v5l3 2" />
      </>
    ),
  };

  return <svg {...commonProps}>{icons[name] ?? icons.package}</svg>;
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/quan-tri") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      <div className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <Link href="/quan-tri" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D7407A] font-bold text-white">
            Z
          </div>
          <span className="font-bold text-[#172B4D]">Ưu Đãi Mẹ Bé</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600"
          aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <svg
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Đóng menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-16 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:top-0 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link
          href="/quan-tri"
          className="hidden h-20 items-center gap-3 border-b border-slate-100 px-6 lg:flex"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D7407A] text-xl font-bold text-white">
            Z
          </div>
          <div>
            <p className="font-bold text-[#172B4D]">Ưu Đãi Mẹ Bé</p>
            <p className="mt-0.5 text-xs text-slate-400">ADMIN PORTAL</p>
          </div>
        </Link>

        <div className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
          {navigationGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.12em] text-slate-400">
                {group.title}
              </p>

              <nav className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-[#FCE7EF] text-[#C52E69]"
                          : "text-slate-600 hover:bg-slate-50 hover:text-[#172B4D]"
                      }`}
                    >
                      <MenuIcon name={item.icon} />
                      <span>{item.label}</span>
                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#D7407A]" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-700">
              Khu vực quản trị
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Chỉ dành cho tài khoản được cấp quyền
            </p>
          </div>
        </div>
      </aside>

      <div className="h-16 lg:hidden" />
    </>
  );
}
