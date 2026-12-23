"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    label: "Tổng quan",
    href: "/quan-ly-don-hang",
    icon: "▦",
  },
  {
    label: "Quản lý đơn hàng",
    href: "/quan-ly-don-hang/don-hang",
    icon: "▤",
  },
];

export default function OrderManagerSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
      <div className="flex h-16 items-center border-b border-slate-100 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fcebf2] font-bold text-[#d7407a]">
          QL
        </div>
        <div className="ml-3">
          <p className="text-sm font-bold text-slate-900">Quản lý đơn hàng</p>
          <p className="text-xs text-slate-400">Ưu Đãi Mẹ Bé</p>
        </div>
      </div>

      <nav className="space-y-1 p-4">
        {navigation.map((item) => {
          const active =
            item.href === "/quan-ly-don-hang"
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-[#fcebf2] text-[#c33169]"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
