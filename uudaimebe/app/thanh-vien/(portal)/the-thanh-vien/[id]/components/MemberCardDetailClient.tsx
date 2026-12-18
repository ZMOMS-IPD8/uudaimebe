"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import MemberCardBenefitItem from "./MemberCardBenefitItem";
import MemberCardBenefitSummary from "./MemberCardBenefitSummary";

type Benefit = {
  id: string;
  san_pham_id: string | null;
  ten_san_pham: string;
  ma_san_pham: string | null;
  anh_san_pham: string | null;
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  so_luong: number;
  so_luong_da_dat: number;
  so_luong_da_giao: number;
  so_luong_con_lai: number;
  trang_thai: boolean;
};

type MemberCardDetail = {
  id: string;
  mau_the_id: string;
  ten_the: string;
  anh_the: string | null;
  anh_bia: string | null;
  trang_thai: string;
  so_luong_quyen_loi: number;
  so_luong_san_pham_con_lai: number;
  quyen_loi: Benefit[];
};

type ApiResponse = {
  success: boolean;
  message: string;
  data?: MemberCardDetail;
};

function getCardStatus(status: string) {
  switch (status) {
    case "da_kich_hoat":
      return {
        label: "Đã kích hoạt",
        className: "bg-green-50 text-green-700",
      };

    case "chua_kich_hoat":
      return {
        label: "Chưa kích hoạt",
        className: "bg-amber-50 text-amber-700",
      };

    case "da_huy":
      return {
        label: "Đã hủy",
        className: "bg-red-50 text-red-700",
      };

    default:
      return {
        label: "Không xác định",
        className: "bg-gray-100 text-gray-600",
      };
  }
}

export default function MemberCardDetailClient({ cardId }: { cardId: string }) {
  const [card, setCard] = useState<MemberCardDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCard() {
      try {
        setLoading(true);
        setError("");
        setNotFound(false);
        setCard(null);

        const response = await fetch(
          `/api/thanh-vien/the-thanh-vien/${encodeURIComponent(cardId)}`,
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result: ApiResponse = await response.json();

        if (response.status === 404) {
          setNotFound(true);
          return;
        }

        if (response.status === 401) {
          throw new Error(
            "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
          );
        }

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Không thể tải chi tiết thẻ.");
        }

        setCard(result.data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCard();

    return () => controller.abort();
  }, [cardId, retryKey]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-7 w-48 rounded bg-[#F1F2F5]" />
        <div className="h-56 rounded-2xl bg-[#F1F2F5]" />
        <div className="h-40 rounded-2xl bg-[#F1F2F5]" />
        <div className="h-64 rounded-2xl bg-[#F1F2F5]" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="rounded-2xl border border-[#E7E7EC] bg-white px-5 py-14 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0F5] text-3xl text-[#D7407A]">
          ♡
        </div>

        <h2 className="mt-5 text-lg font-bold text-[#20212A]">
          Không tìm thấy thẻ thành viên
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#9294A0]">
          Thẻ không tồn tại, chưa được kích hoạt hoặc không thuộc tài khoản
          thành viên của bạn.
        </p>

        <Link
          href="/thanh-vien/the-thanh-vien"
          className="mt-5 inline-flex rounded-xl bg-[#D7407A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#C33169]"
        >
          Quay lại danh sách thẻ
        </Link>
      </div>
    );
  }

  if (error || !card) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
        <p className="font-semibold text-red-700">Không thể tải chi tiết thẻ</p>

        <p className="mt-1 text-sm leading-6 text-red-600">
          {error || "Đã xảy ra lỗi khi tải dữ liệu."}
        </p>

        <button
          type="button"
          onClick={() => setRetryKey((current) => current + 1)}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          Thử tải lại
        </button>
      </div>
    );
  }

  const benefits = card.quyen_loi ?? [];
  const cardStatus = getCardStatus(card.trang_thai);

  const totalQuantity = benefits.reduce(
    (total, item) => total + Number(item.so_luong || 0),
    0,
  );

  const orderedQuantity = benefits.reduce(
    (total, item) => total + Number(item.so_luong_da_dat || 0),
    0,
  );

  const deliveredQuantity = benefits.reduce(
    (total, item) => total + Number(item.so_luong_da_giao || 0),
    0,
  );

  const remainingQuantity = benefits.reduce(
    (total, item) => total + Number(item.so_luong_con_lai || 0),
    0,
  );

  const image = card.anh_bia || card.anh_the;

  return (
    <div className="space-y-7">
      <section>
        <Link
          href="/thanh-vien/the-thanh-vien"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#9294A0] transition hover:text-[#D7407A]"
        >
          <span>←</span>
          Quay lại danh sách thẻ
        </Link>

        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D7407A]">
            CỘNG ĐỒNG BẦU
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-[#20212A]">
            Chi tiết thẻ thành viên
          </h1>

          <p className="mt-2 text-sm text-[#656775]">
            Theo dõi thẻ thành viên và các quyền lợi sản phẩm được cấp.
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E7E7EC] bg-white shadow-sm">
        <div className="bg-[#FFF5F8] p-3 sm:p-5">
          {image ? (
            <div className="overflow-hidden rounded-xl">
              <img
                src={image}
                alt={card.ten_the}
                className="block h-auto max-h-[420px] w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex aspect-[16/9] items-center justify-center rounded-xl bg-[#FCEBF2] text-sm text-[#9294A0]">
              Chưa có hình ảnh thẻ
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#20212A]">{card.ten_the}</h2>

            <p className="mt-1 text-sm text-[#9294A0]">
              {benefits.length} quyền lợi sản phẩm
            </p>
          </div>

          <span
            className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${cardStatus.className}`}
          >
            {cardStatus.label}
          </span>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#20212A]">
            Tổng quan quyền lợi
          </h2>

          <p className="mt-1 text-sm text-[#9294A0]">
            Thống kê số lượng sản phẩm được cấp và tình trạng sử dụng.
          </p>
        </div>

        <MemberCardBenefitSummary
          totalQuantity={totalQuantity}
          orderedQuantity={orderedQuantity}
          deliveredQuantity={deliveredQuantity}
          remainingQuantity={remainingQuantity}
        />
      </section>

      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-bold text-[#20212A]">
              Danh sách quyền lợi
            </h2>

            <p className="mt-1 text-sm text-[#9294A0]">
              Các sản phẩm được cấp theo thẻ thành viên này.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#FFF0F5] px-3 py-1.5 text-xs font-semibold text-[#D7407A]">
            {benefits.length} sản phẩm
          </span>
        </div>

        {benefits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-pink-200 bg-[#FFF9FB] px-5 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0F5] text-2xl text-[#D7407A]">
              ♡
            </div>

            <h3 className="mt-4 font-bold text-[#49343D]">
              Thẻ chưa có quyền lợi sản phẩm
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#9294A0]">
              Hiện tại chưa có sản phẩm nào được ghi nhận trong quyền lợi của
              thẻ này. Vui lòng quay lại sau để kiểm tra cập nhật.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {benefits.map((benefit) => (
              <MemberCardBenefitItem key={benefit.id} benefit={benefit} />
            ))}
          </div>
        )}
      </section>

      <section className="flex gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
        <span className="shrink-0 text-lg text-[#3478D4]">ⓘ</span>

        <div>
          <p className="text-sm font-bold text-[#3D638C]">Lưu ý về quyền lợi</p>

          <p className="mt-1 text-xs leading-6 text-[#64809C]">
            Số lượng quyền lợi được cập nhật theo dữ liệu đặt và giao sản phẩm
            trên hệ thống. Số lượng còn lại thể hiện quyền lợi chưa được sử
            dụng.
          </p>
        </div>
      </section>
    </div>
  );
}
