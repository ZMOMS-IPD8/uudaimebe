import type { FormEvent } from "react";

type StatusFilter = "all" | "active" | "inactive";

type MemberSearchProps = {
  keyword: string;
  status: StatusFilter;
  loading: boolean;
  hasLoaded: boolean;
  onKeywordChange: (value: string) => void;
  onSearch: (event: FormEvent<HTMLFormElement>) => void;
  onStatusChange: (value: StatusFilter) => void;
  onRefresh: () => void;
};

export default function MemberSearch({
  keyword,
  status,
  loading,
  hasLoaded,
  onKeywordChange,
  onSearch,
  onStatusChange,
  onRefresh,
}: MemberSearchProps) {
  const filters: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Tất cả" },
    { value: "active", label: "Đang hoạt động" },
    { value: "inactive", label: "Đã khóa" },
  ];

  return (
    <div className="border-b border-border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-text-primary">
            Danh sách thành viên phụ trách
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Khách hàng đã kích hoạt thẻ và được phân công cho bạn phụ trách.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading || !hasLoaded}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-text-secondary transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">↻</span>
          Làm mới
        </button>
      </div>

      <form
        onSubmit={onSearch}
        className="mt-5 flex flex-col gap-3 md:flex-row"
      >
        <div className="relative min-w-0 flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
            ⌕
          </span>

          <input
            type="search"
            value={keyword}
            onChange={(event) => onKeywordChange(event.target.value)}
            placeholder="Tìm theo họ tên, số điện thoại hoặc email..."
            className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="h-11 rounded-xl bg-primary px-6 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          Tìm kiếm
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-text-secondary">
          Trạng thái:
        </span>

        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            disabled={loading}
            onClick={() => onStatusChange(filter.value)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              status === filter.value
                ? "bg-primary text-white"
                : "bg-background-secondary text-text-secondary hover:bg-background-tertiary"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
}
