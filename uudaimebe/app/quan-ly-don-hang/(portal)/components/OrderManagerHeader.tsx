import OrderManagerLogoutButton from "./OrderManagerLogoutButton";

export default function OrderManagerHeader({ name }: { name: string }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="lg:hidden">
        <p className="text-sm font-bold text-slate-900">Quản lý đơn hàng</p>
      </div>

      <div className="hidden lg:block">
        <p className="text-sm text-slate-500">Hệ thống quản lý vận chuyển</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800">{name}</p>
          <p className="text-xs text-slate-400">Quản lý đơn hàng</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fcebf2] text-sm font-bold text-[#c33169]">
          {name.charAt(0).toUpperCase()}
        </div>
        <OrderManagerLogoutButton />
      </div>
    </header>
  );
}
