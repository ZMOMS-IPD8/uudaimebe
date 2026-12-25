import type { AdminMember } from "../../components/member-types";

import { formatMemberDate } from "../../components/member-utils";

type Props = {
  member: AdminMember;
};

export default function MemberActivity({ member }: Props) {
  const items = [
    {
      title: "Thành viên tham gia hệ thống",
      description: "Hồ sơ thành viên được tạo.",
      date: member.ngay_tao,
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-bold text-[#172B4D]">Thông tin hoạt động</h2>
        <p className="mt-1 text-xs text-slate-400">
          Các mốc thông tin hiện có của thành viên
        </p>
      </div>

      <div className="space-y-5 p-5">
        {items.map((item) => (
          <div key={item.title} className="flex gap-3">
            <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FCE7EF] text-[#D7407A]">
              <span className="h-2 w-2 rounded-full bg-[#D7407A]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#172B4D]">
                {item.title}
              </p>
              <p className="mt-1 text-xs text-slate-500">{item.description}</p>
              <p className="mt-1 text-xs text-slate-400">
                {formatMemberDate(item.date)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
