"use client";

import type { FormEvent, ReactNode } from "react";
import { useState } from "react";

import type { AdminMember, UpdateMemberInput } from "./member-types";

type Props = {
  member: AdminMember;
  loading: boolean;
  onClose: () => void;
  onSubmit: (input: UpdateMemberInput) => void;
};

const inputClass =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

function toDateInputValue(value: string | null | undefined) {
  if (!value) return "";

  return value.slice(0, 10);
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </span>
      {children}
    </label>
  );
}

export default function MemberFormDialog({
  member,
  loading,
  onClose,
  onSubmit,
}: Props) {
  const [hoTen, setHoTen] = useState(member.ho_ten || "");
  const [email, setEmail] = useState(member.email || "");
  const [phone, setPhone] = useState(member.so_dien_thoai || "");
  const [type, setType] = useState(member.loai_thanh_vien || "");
  const [dueDate, setDueDate] = useState(toDateInputValue(member.ngay_du_sinh));
  const [babyDate, setBabyDate] = useState(
    toDateInputValue(member.ngay_sinh_cua_be),
  );
  const [province, setProvince] = useState(member.tinh_thanh_dang_song || "");
  const [note, setNote] = useState(member.ghi_chu || "");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    const normalizedName = hoTen.trim();
    const normalizedEmail = email.trim();
    const normalizedPhone = phone.trim();

    if (!normalizedName) {
      setError("Vui lòng nhập họ và tên.");
      return;
    }

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setError("Email không đúng định dạng.");
      return;
    }

    if (normalizedPhone && !/^\+?[0-9\s().-]{8,20}$/.test(normalizedPhone)) {
      setError("Số điện thoại không đúng định dạng.");
      return;
    }

    if (dueDate && babyDate) {
      setError("Không thể đồng thời nhập ngày dự sinh và ngày sinh của bé.");
      return;
    }

    if (type === "me_bau" && babyDate) {
      setError("Thành viên thuộc nhóm mẹ bầu không nên có ngày sinh của bé.");
      return;
    }

    if (type === "me_bim" && dueDate) {
      setError("Thành viên thuộc nhóm mẹ bỉm không nên có ngày dự sinh.");
      return;
    }

    setError("");

    onSubmit({
      ho_ten: normalizedName,
      email: normalizedEmail || null,
      so_dien_thoai: normalizedPhone || null,
      ...(type ? { loai_thanh_vien: type as "me_bau" | "me_bim" } : {}),
      ngay_du_sinh: dueDate || null,
      ngay_sinh_cua_be: babyDate || null,
      tinh_thanh_dang_song: province.trim() || null,
      ghi_chu: note.trim() || null,
    });
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-form-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="sticky top-0 z-10 border-b border-slate-100 bg-white px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="member-form-title"
                className="text-lg font-bold text-[#172B4D]"
              >
                Chỉnh sửa thành viên
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Cập nhật thông tin hồ sơ thành viên.
              </p>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              aria-label="Đóng"
              className="rounded-lg px-3 py-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            >
              ✕
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <Field label="Họ và tên" required>
              <input
                value={hoTen}
                onChange={(event) => setHoTen(event.target.value)}
                className={inputClass}
                maxLength={150}
                autoComplete="name"
                disabled={loading}
                required
              />
            </Field>

            <Field label="Số điện thoại">
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className={inputClass}
                inputMode="tel"
                autoComplete="tel"
                maxLength={20}
                disabled={loading}
              />
            </Field>

            <Field label="Email">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass}
                autoComplete="email"
                maxLength={254}
                disabled={loading}
              />
            </Field>

            <Field label="Loại thành viên">
              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className={inputClass}
                disabled={loading}
              >
                <option value="">Chưa phân loại</option>
                <option value="me_bau">Mẹ bầu</option>
                <option value="me_bim">Mẹ bỉm</option>
              </select>
            </Field>

            <Field label="Ngày dự sinh">
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className={inputClass}
                disabled={loading || type === "me_bim"}
              />
            </Field>

            <Field label="Ngày sinh của bé">
              <input
                type="date"
                value={babyDate}
                onChange={(event) => setBabyDate(event.target.value)}
                className={inputClass}
                disabled={loading || type === "me_bau"}
              />
            </Field>

            <Field label="Tỉnh/thành đang sống">
              <input
                value={province}
                onChange={(event) => setProvince(event.target.value)}
                className={inputClass}
                maxLength={150}
                disabled={loading}
              />
            </Field>

            <Field label="Nhân viên phụ trách">
              <input
                value={member.ten_nhan_vien_phu_trach || "Chưa phân công"}
                disabled
                className={inputClass}
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Ghi chú">
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={4}
                  maxLength={2000}
                  disabled={loading}
                  className={`${inputClass} resize-y`}
                  placeholder="Nhập ghi chú về thành viên..."
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {note.length}/2000 ký tự
                </p>
              </Field>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mx-6 mb-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="sticky bottom-0 flex justify-end gap-2 border-t border-slate-100 bg-white px-6 py-4">
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Hủy
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#D7407A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#bd3268] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
