"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

import type { AdminCardTemplate } from "../../components/card-template-types";

type FormValues = {
  ten_the: string;
  slug: string;
  mo_ta: string;
  noi_dung_chi_tiet: string;
  gia_niem_yet: string;
  gia_ban: string;
  trang_thai: boolean;
  thu_tu_hien_thi: string;
};

export type CardTemplateSubmitValues = {
  ten_the: string;
  slug: string;
  mo_ta: string | null;
  noi_dung_chi_tiet: string | null;
  gia_niem_yet: number;
  gia_ban: number;
  trang_thai: boolean;
  thu_tu_hien_thi: number | null;
};

type Props = {
  initialValue?: AdminCardTemplate | null;
  submitLabel?: string;
  loading?: boolean;
  error?: string;
  onSubmit: (values: CardTemplateSubmitValues) => void | Promise<void>;
};

function createInitialValues(template?: AdminCardTemplate | null): FormValues {
  return {
    ten_the: template?.ten_the ?? "",
    slug: template?.slug ?? "",
    mo_ta: template?.mo_ta ?? "",
    noi_dung_chi_tiet: template?.noi_dung_chi_tiet ?? "",
    gia_niem_yet: template?.gia_niem_yet ?? "0",
    gia_ban: template?.gia_ban ?? "0",
    trang_thai: template?.trang_thai ?? true,
    thu_tu_hien_thi:
      template?.thu_tu_hien_thi != null ? String(template.thu_tu_hien_thi) : "",
  };
}

function formatInputNumber(value: string) {
  return value.replace(/\D/g, "");
}

function parseNonNegativeInteger(value: string): number | null {
  if (!value.trim()) return null;

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
}

export default function CardTemplateForm({
  initialValue,
  submitLabel = "Lưu mẫu thẻ",
  loading = false,
  error = "",
  onSubmit,
}: Props) {
  const [values, setValues] = useState<FormValues>(() =>
    createInitialValues(initialValue),
  );

  const [validationError, setValidationError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isLoading = loading || submitting;

  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    setValidationError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setValidationError("");

    const tenThe = values.ten_the.trim();
    const slug = values.slug.trim();

    const giaNiemYet = parseNonNegativeInteger(values.gia_niem_yet);
    const giaBan = parseNonNegativeInteger(values.gia_ban);

    const thuTu = values.thu_tu_hien_thi.trim()
      ? parseNonNegativeInteger(values.thu_tu_hien_thi)
      : null;

    if (!tenThe) {
      setValidationError("Vui lòng nhập tên mẫu thẻ.");
      return;
    }

    if (tenThe.length > 255) {
      setValidationError("Tên mẫu thẻ không được vượt quá 255 ký tự.");
      return;
    }

    if (!slug) {
      setValidationError("Vui lòng nhập slug.");
      return;
    }

    if (slug.length > 255) {
      setValidationError("Slug không được vượt quá 255 ký tự.");
      return;
    }

    if (giaNiemYet === null || giaBan === null) {
      setValidationError(
        "Giá thẻ phải là số nguyên không âm và không vượt quá giới hạn cho phép.",
      );
      return;
    }

    if (giaBan > giaNiemYet) {
      setValidationError("Giá bán không được lớn hơn giá niêm yết.");
      return;
    }

    if (values.thu_tu_hien_thi.trim() !== "" && thuTu === null) {
      setValidationError("Thứ tự hiển thị phải là số nguyên không âm.");
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit({
        ten_the: tenThe,
        slug,
        mo_ta: values.mo_ta.trim() || null,
        noi_dung_chi_tiet: values.noi_dung_chi_tiet.trim() || null,
        gia_niem_yet: giaNiemYet,
        gia_ban: giaBan,
        trang_thai: values.trang_thai,
        thu_tu_hien_thi: thuTu,
      });
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi lưu mẫu thẻ.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

  const labelClass = "text-sm font-semibold text-slate-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-bold text-slate-900">
            Thông tin cơ bản
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Thông tin nhận diện và nội dung giới thiệu mẫu thẻ.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="ten_the" className={labelClass}>
              Tên mẫu thẻ *
            </label>

            <input
              id="ten_the"
              name="ten_the"
              value={values.ten_the}
              onChange={(event) => updateField("ten_the", event.target.value)}
              className={inputClass}
              placeholder="Nhập tên mẫu thẻ"
              maxLength={255}
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="slug" className={labelClass}>
              Slug *
            </label>

            <input
              id="slug"
              name="slug"
              value={values.slug}
              onChange={(event) => updateField("slug", event.target.value)}
              className={inputClass}
              placeholder="vi-du-mau-the"
              maxLength={255}
              autoComplete="off"
              disabled={isLoading}
            />

            <p className="mt-1.5 text-xs text-slate-400">
              Dùng làm định danh trên đường dẫn hiển thị mẫu thẻ.
            </p>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="mo_ta" className={labelClass}>
              Mô tả ngắn
            </label>

            <textarea
              id="mo_ta"
              name="mo_ta"
              value={values.mo_ta}
              onChange={(event) => updateField("mo_ta", event.target.value)}
              className={`${inputClass} min-h-24 resize-y`}
              placeholder="Nhập mô tả ngắn về mẫu thẻ"
              disabled={isLoading}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="noi_dung_chi_tiet" className={labelClass}>
              Nội dung chi tiết
            </label>

            <textarea
              id="noi_dung_chi_tiet"
              name="noi_dung_chi_tiet"
              value={values.noi_dung_chi_tiet}
              onChange={(event) =>
                updateField("noi_dung_chi_tiet", event.target.value)
              }
              className={`${inputClass} min-h-48 resize-y`}
              placeholder="Nhập nội dung chi tiết của mẫu thẻ"
              disabled={isLoading}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-bold text-slate-900">
            Giá và hiển thị
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Thiết lập giá niêm yết, giá bán và trạng thái mẫu thẻ.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="gia_niem_yet" className={labelClass}>
              Giá niêm yết (VNĐ) *
            </label>

            <input
              id="gia_niem_yet"
              name="gia_niem_yet"
              type="text"
              inputMode="numeric"
              value={values.gia_niem_yet}
              onChange={(event) =>
                updateField(
                  "gia_niem_yet",
                  formatInputNumber(event.target.value),
                )
              }
              className={inputClass}
              placeholder="0"
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="gia_ban" className={labelClass}>
              Giá bán (VNĐ) *
            </label>

            <input
              id="gia_ban"
              name="gia_ban"
              type="text"
              inputMode="numeric"
              value={values.gia_ban}
              onChange={(event) =>
                updateField("gia_ban", formatInputNumber(event.target.value))
              }
              className={inputClass}
              placeholder="0"
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="thu_tu_hien_thi" className={labelClass}>
              Thứ tự hiển thị
            </label>

            <input
              id="thu_tu_hien_thi"
              name="thu_tu_hien_thi"
              type="text"
              inputMode="numeric"
              value={values.thu_tu_hien_thi}
              onChange={(event) =>
                updateField(
                  "thu_tu_hien_thi",
                  formatInputNumber(event.target.value),
                )
              }
              className={inputClass}
              placeholder="Để trống nếu chưa thiết lập"
              disabled={isLoading}
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                Trạng thái mẫu thẻ
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {values.trang_thai ? "Đang hoạt động" : "Đang tạm ẩn"}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-label="Trạng thái mẫu thẻ"
              aria-checked={values.trang_thai}
              onClick={() => updateField("trang_thai", !values.trang_thai)}
              disabled={isLoading}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                values.trang_thai ? "bg-emerald-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                  values.trang_thai ? "left-6" : "left-1"
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {(validationError || error) && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {validationError || error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          href="/quan-tri/mau-the-thanh-vien"
          aria-disabled={isLoading}
          tabIndex={isLoading ? -1 : 0}
          className={`rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 ${
            isLoading ? "pointer-events-none opacity-50" : ""
          }`}
        >
          Hủy
        </Link>

        <button
          type="submit"
          disabled={isLoading}
          className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Đang lưu..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
