import MemberTableRow from "./MemberTableRow";

type Member = {
  id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  loai_thanh_vien: string | null;
  tinh_thanh_dang_song: string | null;
  trang_thai: boolean;
  ngay_tao: string;
  so_luong_the: number;
};

type MemberTableProps = {
  members: Member[];
  loading: boolean;
  hasLoaded: boolean;
  error: string;
  onActivate: () => void;
};

export default function MemberTable({
  members,
  loading,
  hasLoaded,
  error,
  onActivate,
}: MemberTableProps) {
  return (
    <>
      {error && (
        <div className="m-5 rounded-xl border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-background-secondary text-xs font-semibold uppercase tracking-wide text-text-muted">
            <tr>
              <th className="px-5 py-4">Thành viên</th>
              <th className="px-5 py-4">Liên hệ</th>
              <th className="px-5 py-4">Loại thành viên</th>
              <th className="px-5 py-4">Tỉnh / Thành phố</th>
              <th className="px-5 py-4 text-center">Thẻ thành viên</th>
              <th className="px-5 py-4">Ngày tham gia</th>
              <th className="px-5 py-4">Trạng thái</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center">
                  <div className="inline-flex items-center gap-3 text-sm text-text-secondary">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-primary" />
                    Đang tải danh sách thành viên...
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-sm text-text-muted"
                >
                  Không thể hiển thị dữ liệu.
                </td>
              </tr>
            ) : !hasLoaded ? (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center">
                  <div className="text-3xl text-text-muted">♙</div>
                  <p className="mt-3 font-semibold text-text-secondary">
                    Tra cứu thành viên
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    Nhấn tìm kiếm để tra cứu khách hàng thuộc phạm vi phụ trách
                    của bạn.
                  </p>
                </td>
              </tr>
            ) : members.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center">
                  <div className="text-3xl text-text-muted">♙</div>
                  <p className="mt-3 font-semibold text-text-secondary">
                    Không tìm thấy thành viên
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    Thử thay đổi từ khóa hoặc bộ lọc tìm kiếm.
                  </p>
                  <button
                    type="button"
                    onClick={onActivate}
                    className="mt-4 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
                  >
                    Kích hoạt thẻ thành viên
                  </button>
                </td>
              </tr>
            ) : (
              members.map((member) => (
                <MemberTableRow key={member.id} member={member} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
