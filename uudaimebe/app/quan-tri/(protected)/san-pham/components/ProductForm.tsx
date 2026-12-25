"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

import type { AdminProduct, ProductSubmitValues } from "./product-types";
import { formatSlug } from "./product-utils";

type FormValues = {
  ten_san_pham: string;
  slug: string;
  mo_ta: string;
  thuong_hieu: string;
  don_vi_tinh: string;
  gia_niem_yet: string;
  trang_thai: boolean;
};

type Props = {
  initialValue?: AdminProduct | null;
  submitLabel?: string;
  loading?: boolean;
  error?: string;
  onSubmit: (values: ProductSubmitValues) => void | Promise<void>;
};

function createInitialValues(product?: AdminProduct | null): FormValues {
  return {
    ten_san_pham: product?.ten_san_pham ?? "",
    slug: product?.slug ?? "",
    mo_ta: product?.mo_ta ?? "",
    thuong_hieu: product?.thuong_hieu ?? "",
    don_vi_tinh: product?.don_vi_tinh ?? "",
    gia_niem_yet:
      product?.gia_niem_yet != null ? String(product.gia_niem_yet) : "0",
    trang_thai: product?.trang_thai ?? true,
  };
}

function parseNonNegativeInteger(value: string): number | null {
  if (!value.trim()) return null;

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
}

export default function ProductForm({
  initialValue,
  submitLabel = "Lưu sản phẩm",
  loading = false,
  error = "",
  onSubmit,
}: Props) {
  const [values, setValues] = useState<FormValues>(() =>
    createInitialValues(initialValue),
  );

  const [validationError, setValidationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [slugEdited, setSlugEdited] = useState(Boolean(initialValue));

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

  function handleNameChange(value: string) {
    setValues((current) => ({
      ...current,
      ten_san_pham: value,
      slug: slugEdited ? current.slug : formatSlug(value),
    }));

    setValidationError("");
  }

  function handleSlugChange(value: string) {
    setSlugEdited(true);
    updateField("slug", formatSlug(value));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setValidationError("");

    const tenSanPham = values.ten_san_pham.trim();
    const slug = values.slug.trim();
    const giaNiemYet = parseNonNegativeInteger(values.gia_niem_yet);

    if (!tenSanPham) {
      setValidationError("Vui lòng nhập tên sản phẩm.");
      return;
    }

    if (tenSanPham.length > 255) {
      setValidationError("Tên sản phẩm không được vượt quá 255 ký tự.");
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

    if (giaNiemYet === null) {
      setValidationError(
        "Giá niêm yết phải là số nguyên không âm và nằm trong giới hạn cho phép.",
      );
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit({
        ten_san_pham: tenSanPham,
        slug,
        mo_ta: values.mo_ta.trim() || null,
        anh_san_pham: null,
        anh_phu: [],
        thuong_hieu: values.thuong_hieu.trim() || null,
        don_vi_tinh: values.don_vi_tinh.trim() || null,
        gia_niem_yet: giaNiemYet,
        trang_thai: values.trang_thai,
      });
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi lưu sản phẩm.",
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
            Thông tin nhận diện và mô tả sản phẩm.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="ten_san_pham" className={labelClass}>
              Tên sản phẩm *
            </label>

            <input
              id="ten_san_pham"
              value={values.ten_san_pham}
              onChange={(event) => handleNameChange(event.target.value)}
              className={inputClass}
              placeholder="Nhập tên sản phẩm"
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
              value={values.slug}
              onChange={(event) => handleSlugChange(event.target.value)}
              className={inputClass}
              placeholder="ten-san-pham"
              maxLength={255}
              disabled={isLoading}
            />

            <p className="mt-1.5 text-xs text-slate-400">
              Tự tạo từ tên sản phẩm. Chị có thể chỉnh sửa nếu cần.
            </p>
          </div>

          <div>
            <label htmlFor="thuong_hieu" className={labelClass}>
              Thương hiệu
            </label>

            <input
              id="thuong_hieu"
              value={values.thuong_hieu}
              onChange={(event) =>
                updateField("thuong_hieu", event.target.value)
              }
              className={inputClass}
              placeholder="Nhập thương hiệu"
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="don_vi_tinh" className={labelClass}>
              Đơn vị tính
            </label>

            <input
              id="don_vi_tinh"
              value={values.don_vi_tinh}
              onChange={(event) =>
                updateField("don_vi_tinh", event.target.value)
              }
              className={inputClass}
              placeholder="Ví dụ: hộp, chai, quyển..."
              disabled={isLoading}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="mo_ta" className={labelClass}>
              Mô tả sản phẩm
            </label>

            <textarea
              id="mo_ta"
              value={values.mo_ta}
              onChange={(event) => updateField("mo_ta", event.target.value)}
              className={`${inputClass} min-h-32 resize-y`}
              placeholder="Nhập mô tả sản phẩm..."
              disabled={isLoading}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-bold text-slate-900">
            Giá và trạng thái
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Thiết lập giá niêm yết và trạng thái hiển thị sản phẩm.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="gia_niem_yet" className={labelClass}>
              Giá niêm yết (VNĐ) *
            </label>

            <input
              id="gia_niem_yet"
              type="text"
              inputMode="numeric"
              value={values.gia_niem_yet}
              onChange={(event) =>
                updateField(
                  "gia_niem_yet",
                  event.target.value.replace(/\D/g, ""),
                )
              }
              className={inputClass}
              placeholder="0"
              disabled={isLoading}
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                Trạng thái sản phẩm
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {values.trang_thai ? "Đang hoạt động" : "Đang tạm ẩn"}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-label="Trạng thái sản phẩm"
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
          href="/quan-tri/san-pham"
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
