import Link from "next/link";

import AdminStatusBadge from "../../components/common/AdminStatusBadge";

import type { AdminMember } from "./member-types";
import { formatMemberDate, getInitials, getMemberType } from "./member-utils";

type Props = {
  member: AdminMember;
};

export default function MemberTableRow({ member }: Props) {
  return (
    <tr className="transition hover:bg-slate-50/80">
      <td className="px-5 py-4">
        <div className="flex min-w-52 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCE7EF] text-sm font-bold text-[#D7407A]">
            {getInitials(member.ho_ten)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#172B4D]">
              {member.ho_ten || "Chưa cập nhật"}
            </p>
            <p className="mt-1 truncate text-xs text-slate-400">
              {member.email || "Chưa có email"}
            </p>
          </div>
        </div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
        {member.so_dien_thoai || "Chưa cập nhật"}
      </td>

      <td className="whitespace-nowrap px-5 py-4">
        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          {getMemberType(member.loai_thanh_vien)}
        </span>
      </td>

      <td className="px-5 py-4">
        <AdminStatusBadge
          active={member.trang_thai}
          label={member.trang_thai ? "Đang hoạt động" : "Đã khóa"}
          variant="dot"
        />
      </td>

      <td className="min-w-36 px-5 py-4 text-sm text-slate-600">
        {member.ten_nhan_vien_phu_trach || "Chưa phân công"}
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
        {formatMemberDate(member.ngay_tao)}
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-right">
        <Link
          href={`/quan-tri/thanh-vien/${member.id}`}
          className="inline-flex items-center rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#172B4D] transition hover:border-[#D7407A] hover:text-[#D7407A]"
        >
          Chi tiết
        </Link>
      </td>
    </tr>
  );
}
