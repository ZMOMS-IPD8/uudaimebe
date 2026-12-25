"use client";

import type { MemberCardTemplateOption } from "./member-card-types";

type Props = {
  search: string;
  phone: string;
  status: string;
  templateId: string;
  activatedFrom: string;
  activatedTo: string;
  templates: MemberCardTemplateOption[];
  onSearchChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onTemplateChange: (value: string) => void;
  onActivatedFromChange: (value: string) => void;
  onActivatedToChange: (value: string) => void;
  onSearch: () => void;
  onReset: () => void;
  loading: boolean;
};

export default function MemberCardFilters({
  search,
  phone,
  status,
  templateId,
  activatedFrom,
  activatedTo,
  templates,
  onSearchChange,
  onPhoneChange,
  onStatusChange,
  onTemplateChange,
  onActivatedFromChange,
  onActivatedToChange,
  onSearch,
  onReset,
  loading,
}: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-[#172B4D]">Tìm kiếm và bộ lọc</h2>
        <p className="mt-1 text-xs text-slate-500">
          Tìm kiếm thành viên, lọc mẫu thẻ, trạng thái và thời gian kích hoạt.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div>
          <label
            htmlFor="member-card-search"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Tên thành viên / mẫu thẻ
          </label>
          <input
            id="member-card-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onSearch();
            }}
            placeholder="Nhập tên thành viên hoặc tên thẻ..."
            className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>

        <div>
          <label
            htmlFor="member-card-phone"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Số điện thoại
          </label>
          <input
            id="member-card-phone"
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(event) => onPhoneChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onSearch();
            }}
            placeholder="Nhập số điện thoại thành viên..."
            className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>

        <div>
          <label
            htmlFor="member-card-status"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Trạng thái thẻ
          </label>
          <select
            id="member-card-status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="chua_kich_hoat">Chưa kích hoạt</option>
            <option value="da_kich_hoat">Đã kích hoạt</option>
            <option value="da_huy">Đã hủy</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="member-card-template"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Mẫu thẻ
          </label>
          <select
            id="member-card-template"
            value={templateId}
            onChange={(event) => onTemplateChange(event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          >
            <option value="">Tất cả mẫu thẻ</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.ten_the}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="member-card-activated-from"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Kích hoạt từ ngày
          </label>
          <input
            id="member-card-activated-from"
            type="date"
            value={activatedFrom}
            max={activatedTo || undefined}
            onChange={(event) => onActivatedFromChange(event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>

        <div>
          <label
            htmlFor="member-card-activated-to"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Kích hoạt đến ngày
          </label>
          <input
            id="member-card-activated-to"
            type="date"
            value={activatedTo}
            min={activatedFrom || undefined}
            onChange={(event) => onActivatedToChange(event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onReset}
          disabled={loading}
          className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Đặt lại bộ lọc
        </button>

        <button
          type="button"
          onClick={onSearch}
          disabled={loading}
          className="h-10 rounded-xl bg-[#D7407A] px-5 text-sm font-semibold text-white transition hover:bg-[#bd3268] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Đang tải..." : "Áp dụng bộ lọc"}
        </button>
      </div>
    </section>
  );
}
