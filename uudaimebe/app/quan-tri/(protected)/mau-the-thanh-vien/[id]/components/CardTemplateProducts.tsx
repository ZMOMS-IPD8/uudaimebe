"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type {
  AdminProductOption,
  AdminTemplateProduct,
} from "./card-template-detail-types";

type Props = {
  templateId: string;
  initialProducts: AdminTemplateProduct[];
  onUpdated: (products: AdminTemplateProduct[]) => void;
};

type ProductListResponse = {
  success: boolean;
  data?: {
    rows: AdminProductOption[];
  };
  message?: string;
};

type ProductResponse = {
  success: boolean;
  data?: AdminTemplateProduct[];
  message?: string;
};

type SaveResponse = {
  success: boolean;
  message?: string;
};

type ProductConfig = {
  san_pham_id: string;
  so_luong: number;
  thu_tu_hien_thi: number;
  trang_thai: boolean;
};

type ValidProductListResponse = ProductListResponse & {
  data: {
    rows: AdminProductOption[];
  };
};

type ValidProductResponse = ProductResponse & {
  data: AdminTemplateProduct[];
};

function isValidProductListResponse(
  value: unknown,
): value is ValidProductListResponse {
  if (!value || typeof value !== "object") return false;

  const result = value as ProductListResponse;

  return (
    result.success === true &&
    result.data !== undefined &&
    Array.isArray(result.data.rows)
  );
}

function isValidProductResponse(value: unknown): value is ValidProductResponse {
  if (!value || typeof value !== "object") return false;

  const result = value as ProductResponse;

  return (
    result.success === true &&
    result.data !== undefined &&
    Array.isArray(result.data)
  );
}

function getErrorMessage(value: unknown, fallback: string) {
  if (
    value &&
    typeof value === "object" &&
    "message" in value &&
    typeof value.message === "string"
  ) {
    return value.message;
  }

  return fallback;
}

export default function CardTemplateProducts({
  templateId,
  initialProducts,
  onUpdated,
}: Props) {
  const [catalog, setCatalog] = useState<AdminProductOption[]>([]);
  const [products, setProducts] =
    useState<AdminTemplateProduct[]>(initialProducts);

  const [selectedProductId, setSelectedProductId] = useState("");
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const savingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadCatalog() {
      try {
        const params = new URLSearchParams({
          page: "1",
          limit: "100",
        });

        const response = await fetch(
          `/api/quan-tri/san-pham?${params.toString()}`,
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
            signal: controller.signal,
          },
        );

        const result: unknown = await response.json();

        if (!response.ok || !isValidProductListResponse(result)) {
          throw new Error(
            getErrorMessage(result, "Không thể tải danh mục sản phẩm."),
          );
        }

        if (!active) return;

        setCatalog(result.data.rows);
      } catch (err) {
        if (!active || controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải danh mục sản phẩm.",
        );
      } finally {
        if (active) {
          setLoadingCatalog(false);
        }
      }
    }

    void loadCatalog();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const updateProduct = useCallback(
    (productId: string, changes: Partial<AdminTemplateProduct>) => {
      setProducts((current) =>
        current.map((product) =>
          product.san_pham_id === productId
            ? { ...product, ...changes }
            : product,
        ),
      );

      setError("");
      setMessage("");
    },
    [],
  );

  function handleAddProduct() {
    if (!selectedProductId || saving || loadingCatalog) return;

    const selected = catalog.find(
      (product) => product.id === selectedProductId,
    );

    if (!selected) return;

    const existed = products.some(
      (product) => product.san_pham_id === selectedProductId,
    );

    if (existed) {
      setError("Sản phẩm này đã có trong cấu hình mẫu thẻ.");
      return;
    }

    const nextProduct: AdminTemplateProduct = {
      id: `new-${selected.id}`,
      mau_the_id: templateId,
      san_pham_id: selected.id,
      so_luong: 1,
      thu_tu_hien_thi: products.length,
      trang_thai: true,
      ten_san_pham: selected.ten_san_pham,
      slug: selected.slug,
      anh_san_pham: selected.anh_san_pham,
      don_vi_tinh: selected.don_vi_tinh,
      thuong_hieu: selected.thuong_hieu,
      gia_niem_yet: selected.gia_niem_yet,
    };

    setProducts((current) => [...current, nextProduct]);
    setSelectedProductId("");
    setError("");
    setMessage("");
  }

  function handleRemoveProduct(productId: string) {
    if (saving) return;

    setProducts((current) =>
      current.filter((product) => product.san_pham_id !== productId),
    );

    setError("");
    setMessage("");
  }

  async function reloadSavedProducts(): Promise<AdminTemplateProduct[]> {
    const response = await fetch(
      `/api/quan-tri/mau-the-thanh-vien/${templateId}/san-pham`,
      {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      },
    );

    const result: unknown = await response.json();

    if (!response.ok || !isValidProductResponse(result)) {
      throw new Error(
        getErrorMessage(
          result,
          "Đã lưu nhưng không thể tải lại cấu hình sản phẩm.",
        ),
      );
    }

    return result.data;
  }

  async function handleSave() {
    if (savingRef.current || loadingCatalog) return;

    if (products.length > 1000) {
      setError("Số lượng sản phẩm trong cấu hình vượt giới hạn.");
      return;
    }

    const productIds = new Set<string>();

    for (const product of products) {
      if (productIds.has(product.san_pham_id)) {
        setError(
          `Sản phẩm "${product.ten_san_pham}" đang bị trùng trong cấu hình.`,
        );
        return;
      }

      productIds.add(product.san_pham_id);

      if (!Number.isSafeInteger(product.so_luong) || product.so_luong <= 0) {
        setError(
          `Số lượng của "${product.ten_san_pham}" phải là số nguyên lớn hơn 0.`,
        );
        return;
      }

      if (
        product.thu_tu_hien_thi !== null &&
        (!Number.isSafeInteger(product.thu_tu_hien_thi) ||
          product.thu_tu_hien_thi < 0)
      ) {
        setError(`Thứ tự của "${product.ten_san_pham}" không hợp lệ.`);
        return;
      }

      if (typeof product.trang_thai !== "boolean") {
        setError(`Trạng thái của "${product.ten_san_pham}" không hợp lệ.`);
        return;
      }
    }

    const payload: ProductConfig[] = products.map((product, index) => ({
      san_pham_id: product.san_pham_id,
      so_luong: product.so_luong,
      thu_tu_hien_thi: product.thu_tu_hien_thi ?? index,
      trang_thai: product.trang_thai,
    }));

    savingRef.current = true;
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/quan-tri/mau-the-thanh-vien/${templateId}/san-pham`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "same-origin",
          cache: "no-store",
          body: JSON.stringify({
            products: payload,
          }),
        },
      );

      const result = (await response.json()) as SaveResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể lưu cấu hình sản phẩm.");
      }

      const savedProducts = await reloadSavedProducts();

      setProducts(savedProducts);
      onUpdated(savedProducts);

      setMessage("Cập nhật sản phẩm thuộc mẫu thẻ thành công.");
      setSelectedProductId("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi lưu cấu hình sản phẩm.",
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const availableProducts = catalog.filter(
    (product) => !products.some((item) => item.san_pham_id === product.id),
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-bold text-slate-900">
          Sản phẩm trong mẫu thẻ
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Thiết lập sản phẩm, số lượng, thứ tự và trạng thái áp dụng cho mẫu
          thẻ. Cấu hình này chỉ áp dụng cho những lần kích hoạt tiếp theo, không
          thay đổi quyền lợi đã cấp cho thành viên.
        </p>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <select
          value={selectedProductId}
          onChange={(event) => setSelectedProductId(event.target.value)}
          disabled={loadingCatalog || saving || availableProducts.length === 0}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-50"
        >
          <option value="">
            {loadingCatalog
              ? "Đang tải sản phẩm..."
              : availableProducts.length
                ? "Chọn sản phẩm để thêm"
                : "Không còn sản phẩm để thêm"}
          </option>

          {availableProducts.map((product) => (
            <option key={product.id} value={product.id}>
              {product.ten_san_pham}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleAddProduct}
          disabled={!selectedProductId || saving || loadingCatalog}
          className="rounded-xl border border-blue-200 px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Thêm sản phẩm
        </button>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center">
          <p className="text-sm font-semibold text-slate-600">
            Chưa có sản phẩm nào
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Chọn sản phẩm phía trên để thêm vào mẫu thẻ.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product, index) => (
            <div
              key={product.san_pham_id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                    {product.anh_san_pham ? (
                      <img
                        src={product.anh_san_pham}
                        alt={product.ten_san_pham}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-slate-400">Ảnh</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {product.ten_san_pham}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {product.thuong_hieu || "Chưa có thương hiệu"}
                      {product.don_vi_tinh ? ` · ${product.don_vi_tinh}` : ""}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveProduct(product.san_pham_id)}
                  disabled={saving}
                  className="self-start text-sm font-medium text-red-600 transition hover:text-red-700 disabled:opacity-50"
                >
                  Xóa
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor={`quantity-${product.san_pham_id}`}
                    className="text-xs font-medium text-slate-500"
                  >
                    Số lượng
                  </label>

                  <input
                    id={`quantity-${product.san_pham_id}`}
                    type="number"
                    min="1"
                    step="1"
                    value={product.so_luong}
                    onChange={(event) =>
                      updateProduct(product.san_pham_id, {
                        so_luong:
                          event.target.value === ""
                            ? 0
                            : Number(event.target.value),
                      })
                    }
                    disabled={saving}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`order-${product.san_pham_id}`}
                    className="text-xs font-medium text-slate-500"
                  >
                    Thứ tự
                  </label>

                  <input
                    id={`order-${product.san_pham_id}`}
                    type="number"
                    min="0"
                    step="1"
                    value={product.thu_tu_hien_thi ?? index}
                    onChange={(event) =>
                      updateProduct(product.san_pham_id, {
                        thu_tu_hien_thi:
                          event.target.value === ""
                            ? null
                            : Number(event.target.value),
                      })
                    }
                    disabled={saving}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500 disabled:bg-slate-50"
                  />
                </div>

                <div className="col-span-2 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 sm:col-span-1">
                  <span className="text-xs font-medium text-slate-600">
                    Áp dụng
                  </span>

                  <button
                    type="button"
                    role="switch"
                    aria-label={`Áp dụng sản phẩm ${product.ten_san_pham}`}
                    aria-checked={product.trang_thai}
                    onClick={() =>
                      updateProduct(product.san_pham_id, {
                        trang_thai: !product.trang_thai,
                      })
                    }
                    disabled={saving}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      product.trang_thai ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                        product.trang_thai ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {(error || message) && (
        <div
          role={error ? "alert" : "status"}
          className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {error || message}
        </div>
      )}

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving || loadingCatalog}
          className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Đang lưu..." : "Lưu cấu hình sản phẩm"}
        </button>
      </div>
    </section>
  );
}
