"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import MemberCardSummary from "./MemberCardSummary";
import MemberCardItem from "./MemberCardItem";
import MemberCardEmpty from "./MemberCardEmpty";
import MemberCardSkeleton from "./MemberCardSkeleton";

export type MemberCard = {
  id: string;
  mau_the_id: string;
  ten_the: string;
  ma_mau_the: string;
  anh_the: string | null;
  anh_bia: string | null;
  ngay_kich_hoat: string | null;
  trang_thai: string;
  anh_minh_chung_kich_hoat: string | null;
  so_luong_quyen_loi: number;
  so_luong_san_pham_con_lai: number;
  co_don_hang: boolean;
  trang_thai_don_hang: string | null;
};

type ApiResponse = {
  success: boolean;
  message: string;
  data?: MemberCard[];
  meta?: {
    total: number;
  };
};

export default function MemberCardsClient() {
  const [cards, setCards] = useState<MemberCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadCards() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/thanh-vien/the-thanh-vien", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        const result: ApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Không thể tải danh sách thẻ.");
        }

        setCards(result.data ?? []);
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

    loadCards();

    return () => controller.abort();
  }, []);

  const totalBenefits = cards.reduce(
    (total, card) => total + (card.so_luong_quyen_loi || 0),
    0,
  );

  const totalRemaining = cards.reduce(
    (total, card) => total + (card.so_luong_san_pham_con_lai || 0),
    0,
  );

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D7407A]">
            TÀI KHOẢN THÀNH VIÊN
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-[#20212A]">
            Thẻ thành viên của tôi
          </h1>

          <p className="mt-2 text-sm text-[#656775]">
            Quản lý các thẻ đã kích hoạt và theo dõi quyền lợi sản phẩm.
          </p>
        </div>

        <Link
          href="/mau-the-thanh-vien"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-pink-200 px-5 py-2.5 text-sm font-semibold text-[#D7407A] transition hover:bg-pink-50"
        >
          <span>＋</span>
          Tìm hiểu về thẻ
        </Link>
      </section>

      {loading ? (
        <MemberCardSkeleton />
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
          <p className="font-semibold text-red-700">
            Không thể tải dữ liệu thẻ
          </p>

          <p className="mt-1 text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Tải lại trang
          </button>
        </div>
      ) : (
        <>
          <MemberCardSummary
            totalCards={cards.length}
            totalBenefits={totalBenefits}
            totalRemaining={totalRemaining}
          />

          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-[#20212A]">
                  Danh sách thẻ đã kích hoạt
                </h2>

                <p className="mt-1 text-xs text-[#9294A0]">
                  Các thẻ thuộc tài khoản thành viên của bạn.
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-[#FFF0F5] px-3 py-1.5 text-xs font-semibold text-[#D7407A]">
                {cards.length} thẻ
              </span>
            </div>

            {cards.length === 0 ? (
              <MemberCardEmpty />
            ) : (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {cards.map((card) => (
                  <MemberCardItem key={card.id} card={card} />
                ))}
              </div>
            )}
          </section>

          <section className="flex gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
            <span className="text-lg">ⓘ</span>

            <div>
              <p className="text-sm font-bold text-[#3D638C]">
                Lưu ý khi sử dụng thẻ
              </p>

              <p className="mt-1 text-xs leading-6 text-[#64809C]">
                Quyền lợi sản phẩm được cập nhật theo tình trạng đặt và giao
                hàng. Số lượng sản phẩm còn lại được tính theo quyền lợi của
                thẻ. Khả năng tạo đơn giao quà phụ thuộc vào tình trạng đơn hàng
                hiện tại của từng thẻ.
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
