"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import ProductDetailView from "./ProductDetailView";

export interface SanPhamChiTiet {
  id: string;
  ma_san_pham: string;
  ten_san_pham: string;
  slug: string;
  mo_ta: string | null;
  anh_san_pham: string | null;
  anh_phu: string[];
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  gia_niem_yet: number;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: SanPhamChiTiet | null;
}

interface ProductDetailProps {
  slug: string;
}

type ProductState =
  | { status: "loading" }
  | { status: "success"; product: SanPhamChiTiet }
  | { status: "error"; message: string };

export default function ProductDetail({ slug }: ProductDetailProps) {
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<ProductState>({
    status: "loading",
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadProduct = async () => {
      try {
        const response = await fetch(
          `/api/cong-khai/san-pham/${encodeURIComponent(slug)}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result: ApiResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không thể tải thông tin sản phẩm.",
          );
        }

        if (active) {
          setState({
            status: "success",
            product: result.data,
          });
        }
      } catch (error) {
        if (
          !active ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }

        setState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Đã xảy ra lỗi khi tải thông tin sản phẩm.",
        });
      }
    };

    loadProduct();

    return () => {
      active = false;
      controller.abort();
    };
  }, [slug, retry]);

  if (state.status === "loading") {
    return (
      <main className="min-h-[60vh] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="mb-8 h-4 w-64 rounded bg-gray-200" />
            <div className="grid gap-10 lg:grid-cols-2">
              <div className="aspect-square rounded-3xl bg-gray-100" />
              <div className="space-y-5 py-4">
                <div className="h-5 w-32 rounded bg-gray-200" />
                <div className="h-9 w-3/4 rounded bg-gray-200" />
                <div className="h-7 w-1/2 rounded bg-gray-200" />
                <div className="h-28 rounded-2xl bg-gray-100" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (state.status === "error") {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-white px-4 py-16">
        <div className="w-full max-w-md text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-pink-50 text-4xl">
            🎁
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Không tìm thấy sản phẩm
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            {state.message}
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="rounded-full bg-pink-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-pink-700"
            >
              Thử lại
            </button>

            <Link
              href="/san-pham"
              className="rounded-full border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Xem quà tặng
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <ProductDetailView product={state.product} />;
}
