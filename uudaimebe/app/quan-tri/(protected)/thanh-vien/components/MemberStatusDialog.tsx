type Props = {
  memberName: string;
  active: boolean;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function MemberStatusDialog({
  memberName,
  active,
  loading,
  onClose,
  onConfirm,
}: Props) {
  const action = active ? "mở khóa" : "khóa";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M12 9v4m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z" />
          </svg>
        </div>

        <h2 className="text-lg font-bold text-[#172B4D]">
          Xác nhận {action} thành viên
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Bạn có chắc chắn muốn {action} tài khoản thành viên{" "}
          <span className="font-semibold text-[#172B4D]">{memberName}</span>?
        </p>

        <p className="mt-2 text-xs leading-5 text-slate-400">
          Thao tác này sẽ thay đổi trạng thái thành viên trong hệ thống.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="rounded-xl bg-[#D7407A] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Đang xử lý..." : `Xác nhận ${action}`}
          </button>
        </div>
      </div>
    </div>
  );
}
