import type { AdminMember } from "./member-types";
import { formatMemberDate, getMemberType } from "./member-utils";

type Props = {
  member: AdminMember;
  onClose: () => void;
  onEdit: () => void;
};

function Info({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-xs font-semibold text-slate-500">{label}</p>
      <p className="break-words text-sm font-medium text-[#172B4D]">
        {value || "Chưa cập nhật"}
      </p>
    </div>
  );
}

function MemberStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      {active ? "Đang hoạt động" : "Ngừng hoạt động"}
    </span>
  );
}

export default function MemberDetail({ member, onClose, onEdit }: Props) {
  const memberName = member.ho_ten?.trim() || "Chưa cập nhật";
  const initial = member.ho_ten?.trim().charAt(0).toUpperCase() || "T";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-detail-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="member-detail-title"
              className="text-lg font-bold text-[#172B4D]"
            >
              Thông tin thành viên
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Thông tin hồ sơ và tình trạng thành viên
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg px-3 py-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FCE7EF] text-lg font-bold text-[#D7407A]">
              {initial}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="truncate font-bold text-[#172B4D]">
                {memberName}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {getMemberType(member.loai_thanh_vien)}
              </p>

              <div className="mt-2">
                <MemberStatusBadge active={member.trang_thai} />
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-[#172B4D]">
              Thông tin cá nhân
            </h3>

            <div className="grid gap-4 rounded-xl border border-slate-100 p-4 sm:grid-cols-2">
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
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-[#172B4D]">
              Thông tin quản lý
            </h3>

            <div className="rounded-xl border border-slate-100 p-4">
              <Info
                label="Nhân viên phụ trách"
                value={member.ten_nhan_vien_phu_trach}
              />

              <p className="mt-2 text-xs leading-5 text-slate-400">
                Nhân viên phụ trách được xác lập theo nghiệp vụ kích hoạt thẻ
                thành viên và không thể tự ý thay đổi tại màn hình này.
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-bold text-[#172B4D]">Ghi chú</h3>

            <p className="min-h-12 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-700">
              {member.ghi_chu || "Chưa có ghi chú."}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Đóng
          </button>

          <button
            type="button"
            onClick={onEdit}
            className="rounded-xl bg-[#D7407A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#bd3268]"
          >
            Chỉnh sửa
          </button>
        </div>
      </div>
    </div>
  );
}
