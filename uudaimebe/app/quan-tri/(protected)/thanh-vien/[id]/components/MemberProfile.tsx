import AdminStatusBadge from "../../../components/common/AdminStatusBadge";

import type { AdminMember } from "../../components/member-types";
import { formatMemberDate, getMemberType } from "../../components/member-utils";

type Props = {
  member: AdminMember;
};

export default function MemberProfile({ member }: Props) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-bold text-[#172B4D]">Thông tin hồ sơ</h2>
        <p className="mt-1 text-xs text-slate-400">
          Thông tin cá nhân và phân loại thành viên
        </p>
      </div>

      <div className="p-5">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FCE7EF] text-lg font-bold text-[#D7407A]">
            {member.ho_ten?.trim().charAt(0).toUpperCase() || "T"}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-[#172B4D]">
              {member.ho_ten || "Chưa cập nhật họ tên"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {getMemberType(member.loai_thanh_vien)}
            </p>
          </div>

          <AdminStatusBadge
            active={member.trang_thai}
            label={member.trang_thai ? "Đang hoạt động" : "Đã khóa"}
            variant="dot"
          />
        </div>

        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <Info label="Số điện thoại" value={member.so_dien_thoai} />
          <Info label="Email" value={member.email} />
          <Info
            label="Ngày dự sinh"
            value={formatMemberDate(member.ngay_du_sinh)}
          />
          <Info
            label="Ngày sinh của bé"
            value={formatMemberDate(member.ngay_sinh_cua_be)}
          />
          <Info
            label="Tỉnh/thành đang sống"
            value={member.tinh_thanh_dang_song}
          />
          <Info
            label="Ngày tham gia"
            value={formatMemberDate(member.ngay_tao)}
          />
          <Info
            label="Nhân viên phụ trách"
            value={member.ten_nhan_vien_phu_trach}
          />
          <Info label="Mã tài khoản" value={member.tai_khoan_id} />
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="mb-2 text-xs font-semibold text-slate-500">Ghi chú</p>
          <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
            {member.ghi_chu || "Chưa có ghi chú."}
          </p>
        </div>
      </div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-slate-500">{label}</p>
      <p className="break-words text-sm font-medium text-[#172B4D]">
        {value || "Chưa cập nhật"}
      </p>
    </div>
  );
}
