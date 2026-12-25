import type { ReactNode } from "react";

type Column = {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  className?: string;
};

type Props = {
  columns: Column[];
  children: ReactNode;
  loading?: boolean;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  minWidth?: string;
};

export default function AdminDataTable({
  columns,
  children,
  loading = false,
  empty = false,
  emptyTitle = "Không tìm thấy dữ liệu",
  emptyDescription = "Thử thay đổi từ khóa hoặc điều kiện lọc.",
  minWidth = "900px",
}: Props) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left" style={{ minWidth }}>
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500 ${
                    column.align === "right"
                      ? "text-right"
                      : column.align === "center"
                        ? "text-center"
                        : "text-left"
                  } ${column.className || ""}`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {children}

            {empty && (
              <tr>
                <td colSpan={columns.length} className="px-5 py-16 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="h-6 w-6"
                    >
                      <circle cx="10.5" cy="10.5" r="6.5" />
                      <path d="m16 16 4 4" />
                    </svg>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-slate-600">
                    {emptyTitle}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {emptyDescription}
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {loading && (
        <div className="border-t border-slate-100 px-5 py-2 text-xs text-slate-400">
          Đang cập nhật dữ liệu...
        </div>
      )}
    </div>
  );
}
