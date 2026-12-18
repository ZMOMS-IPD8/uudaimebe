"use client";

import Image from "next/image";
import type { ChangeEvent } from "react";
import MemberDetailCard from "./MemberDetailCard";

type CardTemplate = {
  id: string;
  ma_the: string;
  ten_the: string;
  mo_ta: string | null;
  anh_the: string | null;
  anh_bia: string | null;
  slug: string;
  gia_niem_yet: string;
  gia_ban: string;
  thu_tu_hien_thi: number | null;
  noi_dung_chi_tiet: string | null;
};

type PhoneCheckResult = {
  code: string;
  message: string;
  coTheTiepTuc: boolean;
  thanhVien?: {
    id: string;
    ho_ten: string;
    so_dien_thoai: string;
    nhan_vien_phu_trach_id: string | null;
    nguoi_phu_trach?: {
      id: string;
      ho_ten: string;
      so_dien_thoai: string | null;
    } | null;
  };
};

type ActivateMemberCardDialogProps = {
  open: boolean;
  phone: string;
  checkedPhone: string;
  phoneResult: PhoneCheckResult | null;
  checkingPhone: boolean;
  templates: CardTemplate[];
  loadingTemplates: boolean;
  selectedTemplateId: string;
  selectedTemplate: CardTemplate | null;
  proofImage: File | null;
  previewUrl: string;
  note: string;
  activating: boolean;
  activationError: string;
  onClose: () => void;
  onPhoneChange: (value: string) => void;
  onCheckPhone: () => void;
  onTemplateChange: (id: string) => void;
  onImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onNoteChange: (value: string) => void;
  onActivate: () => void;
};

function formatCurrency(value: string | number | null | undefined) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "Liên hệ";

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getPhoneCheckLabel(code: string) {
  const labels: Record<string, string> = {
    CHUA_DANG_KY: "Chưa đăng ký tài khoản",
    SO_DIEN_THOAI_KHONG_PHAI_TAI_KHOAN_THANH_VIEN:
      "Không phải tài khoản thành viên",
    CHUA_HOAN_TAT_HO_SO: "Chưa hoàn tất hồ sơ",
    TAI_KHOAN_KHONG_HOAT_DONG: "Tài khoản không hoạt động",
    THANH_VIEN_NGUNG_HOAT_DONG: "Hồ sơ thành viên ngừng hoạt động",
    CHUA_CO_NGUOI_PHU_TRACH: "Chưa có nhân viên phụ trách",
    NGUOI_PHU_TRACH_HIEN_TAI: "Khách hàng thuộc bạn phụ trách",
    DA_CO_NGUOI_PHU_TRACH_KHAC: "Đã thuộc nhân viên khác",
  };

  return labels[code] || "Kết quả kiểm tra";
}

function getPhoneCheckStyle(canContinue: boolean) {
  return canContinue
    ? "border-success/20 bg-success-light text-success"
    : "border-danger/20 bg-danger-light text-danger";
}

export default function ActivateMemberCardDialog({
  open,
  phone,
  checkedPhone,
  phoneResult,
  checkingPhone,
  templates,
  loadingTemplates,
  selectedTemplateId,
  selectedTemplate,
  proofImage,
  previewUrl,
  note,
  activating,
  activationError,
  onClose,
  onPhoneChange,
  onCheckPhone,
  onTemplateChange,
  onImageChange,
  onNoteChange,
  onActivate,
}: ActivateMemberCardDialogProps) {
  if (!open) return null;

  const canContinue =
    Boolean(phoneResult?.coTheTiepTuc) && checkedPhone === phone;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="activation-title"
        className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-card shadow-2xl sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-card px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Ưu Đãi Mẹ Bé
            </p>
            <h2
              id="activation-title"
              className="mt-1 text-lg font-bold text-text-primary"
            >
              Kích hoạt thẻ thành viên
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Kiểm tra khách hàng trước khi kích hoạt thẻ.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={activating}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background-secondary text-xl text-text-secondary hover:bg-background-tertiary disabled:opacity-50"
            aria-label="Đóng"
          >
            ×
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <section>
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                1
              </span>
              <h3 className="text-sm font-bold text-text-primary">
                Kiểm tra số điện thoại
              </h3>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(event) => onPhoneChange(event.target.value)}
                placeholder="Nhập số điện thoại thành viên"
                maxLength={10}
                className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-background px-4 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
              />

              <button
                type="button"
                onClick={onCheckPhone}
                disabled={checkingPhone || activating}
                className="h-11 shrink-0 rounded-xl bg-foreground px-5 text-sm font-semibold text-white transition hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {checkingPhone ? "Đang kiểm tra..." : "Kiểm tra"}
              </button>
            </div>

            <p className="mt-2 text-xs text-text-muted">
              Khách hàng cần tự đăng ký tài khoản thành viên trước khi nhân viên
              kích hoạt thẻ.
            </p>

            {phoneResult && checkedPhone === phone && (
              <div
                className={`mt-4 rounded-xl border p-4 ${getPhoneCheckStyle(phoneResult.coTheTiepTuc)}`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">
                    {phoneResult.coTheTiepTuc ? "✓" : "!"}
                  </span>
                  <p className="text-sm font-bold">
                    {getPhoneCheckLabel(phoneResult.code)}
                  </p>
                </div>

                <p className="mt-2 text-sm leading-6">{phoneResult.message}</p>

                {phoneResult.code === "CHUA_DANG_KY" && (
                  <p className="mt-2 text-xs leading-5">
                    Nhân viên không thể tạo tài khoản thay khách hàng. Hướng dẫn
                    khách tự đăng ký rồi kiểm tra lại.
                  </p>
                )}

                {phoneResult.thanhVien && (
                  <MemberDetailCard
                    hoTen={phoneResult.thanhVien.ho_ten}
                    soDienThoai={phoneResult.thanhVien.so_dien_thoai}
                    nhanVienPhuTrach={phoneResult.thanhVien.nguoi_phu_trach}
                  />
                )}
              </div>
            )}
          </section>

          {canContinue && (
            <>
              <section className="border-t border-border pt-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    2
                  </span>
                  <h3 className="text-sm font-bold text-text-primary">
                    Chọn mẫu thẻ
                  </h3>
                </div>

                {loadingTemplates ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[1, 2].map((item) => (
                      <div
                        key={item}
                        className="h-36 animate-pulse rounded-xl bg-background-secondary"
                      />
                    ))}
                  </div>
                ) : templates.length === 0 ? (
                  <div className="rounded-xl border border-warning/20 bg-warning-light p-4 text-sm text-warning">
                    Không có mẫu thẻ đang hoạt động. Vui lòng kiểm tra cấu hình
                    mẫu thẻ.
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {templates.map((template) => {
                      const selected = selectedTemplateId === template.id;
                      const image = template.anh_bia || template.anh_the;

                      return (
                        <button
                          key={template.id}
                          type="button"
                          onClick={() => onTemplateChange(template.id)}
                          className={`overflow-hidden rounded-xl border text-left transition ${
                            selected
                              ? "border-primary bg-primary-soft ring-2 ring-primary/15"
                              : "border-border bg-card hover:border-primary/40"
                          }`}
                        >
                          {image ? (
                            <div className="relative h-28 bg-background-secondary">
                              <Image
                                src={image}
                                alt={template.ten_the}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className="flex h-28 items-center justify-center bg-primary-soft">
                              <Image
                                src="/logo-cdb.png"
                                alt="Cộng Đồng Bầu"
                                width={52}
                                height={52}
                                className="object-contain"
                              />
                            </div>
                          )}

                          <div className="p-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold tracking-wide text-primary">
                                  {template.ma_the}
                                </p>
                                <p className="mt-1 text-sm font-bold text-text-primary">
                                  {template.ten_the}
                                </p>
                              </div>

                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs ${
                                  selected
                                    ? "border-primary bg-primary text-white"
                                    : "border-border text-transparent"
                                }`}
                              >
                                ✓
                              </span>
                            </div>

                            {template.mo_ta && (
                              <p className="mt-2 line-clamp-2 text-xs leading-5 text-text-secondary">
                                {template.mo_ta}
                              </p>
                            )}

                            <div className="mt-3 flex flex-wrap items-baseline gap-2">
                              <span className="text-sm font-bold text-primary">
                                {formatCurrency(template.gia_ban)}
                              </span>

                              {Number(template.gia_niem_yet) >
                                Number(template.gia_ban) && (
                                <span className="text-xs text-text-muted line-through">
                                  {formatCurrency(template.gia_niem_yet)}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="border-t border-border pt-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    3
                  </span>
                  <h3 className="text-sm font-bold text-text-primary">
                    Ảnh minh chứng kích hoạt
                  </h3>
                </div>

                <label
                  htmlFor="activation-proof"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background-secondary p-5 text-center transition hover:border-primary/50"
                >
                  {previewUrl ? (
                    <div className="w-full max-w-sm overflow-hidden rounded-xl">
                      <img
                        src={previewUrl}
                        alt="Ảnh minh chứng"
                        className="max-h-64 w-full rounded-xl object-contain"
                      />
                    </div>
                  ) : (
                    <>
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-2xl text-primary">
                        ↑
                      </span>
                      <p className="mt-3 text-sm font-semibold text-text-primary">
                        Chọn ảnh minh chứng
                      </p>
                      <p className="mt-1 text-xs text-text-muted">
                        JPEG, PNG hoặc WebP · Tối đa 5 MB
                      </p>
                    </>
                  )}

                  <span className="mt-3 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-text-secondary">
                    {previewUrl ? "Thay đổi ảnh" : "Tải ảnh lên"}
                  </span>
                </label>

                <input
                  id="activation-proof"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={onImageChange}
                />

                {proofImage && (
                  <div className="mt-2 flex items-center justify-between gap-3 text-xs text-text-secondary">
                    <span className="min-w-0 truncate">{proofImage.name}</span>
                    <span className="shrink-0">
                      {(proofImage.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                  </div>
                )}
              </section>

              <section className="border-t border-border pt-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    4
                  </span>
                  <h3 className="text-sm font-bold text-text-primary">
                    Ghi chú
                  </h3>
                  <span className="text-xs text-text-muted">
                    Không bắt buộc
                  </span>
                </div>

                <textarea
                  value={note}
                  onChange={(event) => onNoteChange(event.target.value)}
                  maxLength={2000}
                  rows={3}
                  placeholder="Nhập ghi chú liên quan đến việc kích hoạt thẻ..."
                  className="w-full resize-y rounded-xl border border-input bg-background px-4 py-3 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                />

                <p className="mt-1 text-right text-[11px] text-text-muted">
                  {note.length}/2000
                </p>
              </section>

              {selectedTemplate && (
                <section className="rounded-xl border border-primary/20 bg-primary-soft p-4">
                  <p className="text-xs font-semibold text-primary">
                    XÁC NHẬN THÔNG TIN
                  </p>

                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-text-secondary">Khách hàng</span>
                      <strong className="text-right text-text-primary">
                        {phoneResult?.thanhVien?.ho_ten}
                      </strong>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-text-secondary">Số điện thoại</span>
                      <strong className="text-right text-text-primary">
                        {phone}
                      </strong>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-text-secondary">Mẫu thẻ</span>
                      <strong className="text-right text-text-primary">
                        {selectedTemplate.ten_the}
                      </strong>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-text-secondary">Giá bán mẫu</span>
                      <strong className="text-right text-primary">
                        {formatCurrency(selectedTemplate.gia_ban)}
                      </strong>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}

          {activationError && (
            <div className="rounded-xl border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger">
              {activationError}
            </div>
          )}
        </div>

        <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t border-border bg-card p-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={activating}
            className="h-11 rounded-xl border border-border px-5 text-sm font-semibold text-text-secondary hover:bg-background-secondary disabled:opacity-50"
          >
            Hủy
          </button>

          {canContinue && (
            <button
              type="button"
              onClick={onActivate}
              disabled={
                activating ||
                checkingPhone ||
                loadingTemplates ||
                !selectedTemplateId ||
                !proofImage
              }
              className="h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {activating
                ? "Đang tải ảnh và kích hoạt..."
                : "Xác nhận kích hoạt thẻ"}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
