type Pagination = {
  trang: number;
  moiTrang: number;
  tong: number;
  tongTrang: number;
};

type MemberPaginationProps = {
  pagination: Pagination;
  loading: boolean;
  hasLoaded: boolean;
  onPageChange: (page: number) => void;
};

export default function MemberPagination({
  pagination,
  loading,
  hasLoaded,
  onPageChange,
}: MemberPaginationProps) {
  const firstItem =
    pagination.tong === 0
      ? 0
      : (pagination.trang - 1) * pagination.moiTrang + 1;

  const lastItem = Math.min(
    pagination.trang * pagination.moiTrang,
    pagination.tong,
  );

  return (
    <div className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-text-muted">
        Hiển thị{" "}
        <span className="font-semibold text-text-primary">
          {firstItem}–{lastItem}
        </span>{" "}
        trong{" "}
        <span className="font-semibold text-text-primary">
          {pagination.tong.toLocaleString("vi-VN")}
        </span>{" "}
        thành viên
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={loading || !hasLoaded || pagination.trang <= 1}
          onClick={() => onPageChange(pagination.trang - 1)}
          className="h-9 rounded-lg border border-border px-3 text-sm font-medium text-text-secondary transition hover:bg-background-secondary disabled:cursor-not-allowed disabled:opacity-40"
        >
          Trước
        </button>

        <span className="px-2 text-xs font-medium text-text-secondary">
          Trang {pagination.trang} / {Math.max(pagination.tongTrang, 1)}
        </span>

        <button
          type="button"
          disabled={
            loading || !hasLoaded || pagination.trang >= pagination.tongTrang
          }
          onClick={() => onPageChange(pagination.trang + 1)}
          className="h-9 rounded-lg border border-border px-3 text-sm font-medium text-text-secondary transition hover:bg-background-secondary disabled:cursor-not-allowed disabled:opacity-40"
        >
          Tiếp
        </button>
      </div>
    </div>
  );
}
