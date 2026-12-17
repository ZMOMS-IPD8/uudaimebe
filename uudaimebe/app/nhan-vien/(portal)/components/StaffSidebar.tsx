"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuGroups = [
  {
    title: "TỔNG QUAN",
    items: [{ label: "Trang chủ", href: "/nhan-vien", icon: "⌂" }],
  },
  {
    title: "QUẢN LÝ",
    items: [
      {
        label: "Thành viên",
        href: "/nhan-vien/thanh-vien",
        icon: "♙",
      },
      { label: "Đơn giao hàng", href: "/nhan-vien/don-giao-hang", icon: "▤" },
      { label: "Giao hàng", href: "/nhan-vien/giao-hang", icon: "⇢" },
      { label: "Giao dịch", href: "/nhan-vien/giao-dich", icon: "₫" },
    ],
  },
];

export default function StaffSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-[260px] shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102b55] text-lg font-black text-white">
          Z
        </div>
        <div>
          <p className="text-lg font-extrabold tracking-wide text-[#102b55]">
            ZMOMS
          </p>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-slate-400">
            STAFF WORKSPACE
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
        {menuGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-400">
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
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      active
                        ? "bg-[#102b55] text-white shadow-md shadow-blue-900/10"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[#102b55]"
                    }`}
                  >
                    <span className="flex h-7 w-7 items-center justify-center text-lg">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#ff75bd]" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-5">
        <div className="rounded-2xl bg-[#f7f8fc] p-4">
          <p className="text-xs font-bold text-[#102b55]">Cần hỗ trợ?</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Liên hệ quản trị viên nếu bạn gặp vấn đề khi sử dụng hệ thống.
          </p>
        </div>
        <p className="mt-5 text-center text-[10px] text-slate-400">
          ZMoms Internal System · 2026
        </p>
      </div>
    </aside>
  );
}
