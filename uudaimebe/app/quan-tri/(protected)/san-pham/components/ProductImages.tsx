"use client";

import { useEffect, useRef, useState } from "react";

import ProductImageUpload from "./ProductImageUpload";

import type { ProductImageValues } from "./product-types";

type Props = {
  productId: string;
  productSlug: string;
  initialMainImage: string | null;
  initialAdditionalImages: string[];
  onUpdated: (images: ProductImageValues) => void;
};

type UploadResponse = {
  success: true;
  data: {
    url: string;
    path?: string;
    bucket?: string;
  };
};

type AdditionalImage = {
  id: string;
  url: string;
  file: File | null;
  previewUrl: string | null;
};

const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;

function canvasToWebP(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Không thể xử lý hình ảnh."));
          return;
        }

        if (blob.type !== "image/webp") {
          reject(
            new Error(
              "Trình duyệt không hỗ trợ xuất ảnh WebP. Vui lòng sử dụng trình duyệt mới hơn.",
            ),
          );
          return;
        }

        resolve(blob);
      },
      "image/webp",
      quality,
    );
  });
}

async function optimizeImage(file: File): Promise<File> {
  let bitmap: ImageBitmap;

  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Không thể đọc hình ảnh. File có thể bị lỗi.");
  }

  try {
    if (!bitmap.width || !bitmap.height) {
      throw new Error("Kích thước hình ảnh không hợp lệ.");
    }

    const scale = Math.min(
      1,
      MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height),
    );

    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d", {
      alpha: true,
    });

    if (!context) {
      throw new Error("Trình duyệt không hỗ trợ xử lý hình ảnh.");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);

    const qualities = [0.85, 0.75, 0.65, 0.55, 0.45, 0.4];

    let optimizedBlob: Blob | null = null;

    for (const quality of qualities) {
      optimizedBlob = await canvasToWebP(canvas, quality);

      if (optimizedBlob.size <= MAX_UPLOAD_SIZE) {
        break;
      }
    }

    if (!optimizedBlob || optimizedBlob.size > MAX_UPLOAD_SIZE) {
      throw new Error(
        "Ảnh vẫn vượt quá 5MB sau khi tối ưu. Vui lòng chọn ảnh khác.",
      );
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "product-image";

    return new File([optimizedBlob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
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

function isUploadResponse(value: unknown): value is UploadResponse {
  if (!value || typeof value !== "object") return false;

  const result = value as {
    success?: unknown;
    data?: unknown;
  };

  if (
    result.success !== true ||
    !result.data ||
    typeof result.data !== "object"
  ) {
    return false;
  }

  const data = result.data as {
    url?: unknown;
  };

  return typeof data.url === "string" && data.url.length > 0;
}

function isUpdateResponse(value: unknown): value is { success: true } {
  return (
    !!value &&
    typeof value === "object" &&
    "success" in value &&
    value.success === true
  );
}

function validateImageUrl(value: string) {
  if (!value.trim()) return true;

  try {
    const url = new URL(value.trim());

    return (
      (url.protocol === "https:" || url.protocol === "http:") && !!url.hostname
    );
  } catch {
    return false;
  }
}

export default function ProductImages({
  productId,
  productSlug,
  initialMainImage,
  initialAdditionalImages,
  onUpdated,
}: Props) {
  const [mainImage, setMainImage] = useState(initialMainImage ?? "");
  const [mainFile, setMainFile] = useState<File | null>(null);
  const [mainPreview, setMainPreview] = useState<string | null>(null);

  const [additionalImages, setAdditionalImages] = useState<AdditionalImage[]>(
    () =>
      (initialAdditionalImages ?? []).map((url, index) => ({
        id: `existing-${index}-${url}`,
        url,
        file: null,
        previewUrl: null,
      })),
  );

  const [mainDirty, setMainDirty] = useState(false);
  const [additionalDirty, setAdditionalDirty] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const previewUrlsRef = useRef(new Set<string>());

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });

      previewUrlsRef.current.clear();
    };
  }, []);

  function createPreview(file: File) {
    const url = URL.createObjectURL(file);
    previewUrlsRef.current.add(url);
    return url;
  }

  function releasePreview(url: string | null) {
    if (!url) return;

    URL.revokeObjectURL(url);
    previewUrlsRef.current.delete(url);
  }

  function clearFeedback() {
    setError("");
    setMessage("");
  }

  function handleMainImageSelected(file: File) {
    releasePreview(mainPreview);

    const previewUrl = createPreview(file);

    setMainFile(file);
    setMainPreview(previewUrl);
    setMainDirty(true);
    clearFeedback();
  }

  function handleMainImageChange(value: string) {
    releasePreview(mainPreview);

    setMainPreview(null);
    setMainFile(null);
    setMainImage(value);
    setMainDirty(true);
    clearFeedback();
  }

  function handleAdditionalImageSelected(file: File) {
    const previewUrl = createPreview(file);

    setAdditionalImages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        url: "",
        file,
        previewUrl,
      },
    ]);

    setAdditionalDirty(true);
    clearFeedback();
  }

  function removeAdditionalImage(index: number) {
    const image = additionalImages[index];

    if (image) {
      releasePreview(image.previewUrl);
    }

    setAdditionalImages((current) =>
      current.filter((_, currentIndex) => currentIndex !== index),
    );

    setAdditionalDirty(true);
    clearFeedback();
  }

  function moveAdditionalImage(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= additionalImages.length) return;

    setAdditionalImages((current) => {
      const next = [...current];

      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];

      return next;
    });

    setAdditionalDirty(true);
    clearFeedback();
  }

  async function uploadImage(
    file: File,
    category: "anh-chinh" | "anh-phu",
  ): Promise<string> {
    const optimizedFile = await optimizeImage(file);

    if (optimizedFile.size <= 0 || optimizedFile.size > MAX_UPLOAD_SIZE) {
      throw new Error("Ảnh sau tối ưu phải lớn hơn 0 và không quá 5MB.");
    }

    const formData = new FormData();

    formData.append("file", optimizedFile);
    formData.append("module", "san-pham");
    formData.append("category", category);
    formData.append("folder", productSlug);
    formData.append("fileName", optimizedFile.name);

    const response = await fetch("/api/upload", {
      method: "POST",
      credentials: "same-origin",
      body: formData,
    });

    const result: unknown = await response.json();

    if (!response.ok || !isUploadResponse(result)) {
      throw new Error(getErrorMessage(result, "Không thể upload hình ảnh."));
    }

    return result.data.url;
  }

  async function handleSave() {
    if (loading) return;

    if (typeof productSlug !== "string" || !productSlug.trim()) {
      setError("Không tìm thấy slug của sản phẩm.");
      setMessage("");
      return;
    }

    if (!mainDirty && !additionalDirty) {
      setMessage("Không có thay đổi hình ảnh.");
      setError("");
      return;
    }

    if (mainDirty && !mainFile && !validateImageUrl(mainImage)) {
      setError("Đường dẫn ảnh đại diện không hợp lệ.");
      setMessage("");
      return;
    }

    if (
      additionalDirty &&
      additionalImages.some(
        (image) => !image.file && !validateImageUrl(image.url),
      )
    ) {
      setError("Có đường dẫn ảnh phụ không hợp lệ.");
      setMessage("");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      let savedMainImage = mainImage.trim() || null;

      let savedAdditionalImages = additionalImages.map((image) => image.url);

      if (mainDirty && mainFile) {
        savedMainImage = await uploadImage(mainFile, "anh-chinh");
      }

      if (additionalDirty) {
        savedAdditionalImages = [];

        for (const image of additionalImages) {
          if (image.file) {
            const url = await uploadImage(image.file, "anh-phu");
            savedAdditionalImages.push(url);
          } else if (image.url.trim()) {
            savedAdditionalImages.push(image.url.trim());
          }
        }
      }

      const payload: Partial<ProductImageValues> = {};

      if (mainDirty) {
        payload.anh_san_pham = savedMainImage;
      }

      if (additionalDirty) {
        payload.anh_phu = savedAdditionalImages;
      }

      const response = await fetch(
        `/api/quan-tri/san-pham/${productId}/hinh-anh`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "same-origin",
          cache: "no-store",
          body: JSON.stringify(payload),
        },
      );

      const result: unknown = await response.json();

      if (!response.ok || !isUpdateResponse(result)) {
        throw new Error(
          getErrorMessage(result, "Không thể cập nhật hình ảnh."),
        );
      }

      const updatedImages: ProductImageValues = {
        anh_san_pham: savedMainImage,
        anh_phu: savedAdditionalImages,
      };

      releasePreview(mainPreview);

      additionalImages.forEach((image) => {
        releasePreview(image.previewUrl);
      });

      setMainImage(savedMainImage ?? "");
      setMainFile(null);
      setMainPreview(null);

      setAdditionalImages(
        savedAdditionalImages.map((url, index) => ({
          id: `saved-${index}-${url}`,
          url,
          file: null,
          previewUrl: null,
        })),
      );

      setMainDirty(false);
      setAdditionalDirty(false);

      onUpdated(updatedImages);
      setMessage("Cập nhật hình ảnh sản phẩm thành công.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi cập nhật hình ảnh.",
      );
    } finally {
      setLoading(false);
    }
  }

  const hasChanges = mainDirty || additionalDirty;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-bold text-slate-900">Quản lý hình ảnh</h2>

        <p className="mt-1 text-sm text-slate-500">
          Chọn và sắp xếp hình ảnh trước. Ảnh chỉ được tối ưu và upload lên
          Storage khi nhấn Lưu hình ảnh.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-700">
              Ảnh đại diện
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Ảnh chính được sử dụng tại danh sách và trang giới thiệu sản phẩm.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-[180px_1fr]">
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {mainPreview || mainImage ? (
                <img
                  src={mainPreview || mainImage}
                  alt="Ảnh đại diện sản phẩm"
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-sm text-slate-400">Chưa có ảnh</span>
              )}
            </div>

            <div className="space-y-3">
              <ProductImageUpload
                onSelected={handleMainImageSelected}
                disabled={loading}
              />

              <div>
                <label
                  htmlFor="product-main-image-url"
                  className="text-xs font-medium text-slate-500"
                >
                  Hoặc nhập URL ảnh
                </label>

                <input
                  id="product-main-image-url"
                  type="url"
                  value={mainPreview ? "" : mainImage}
                  onChange={(event) => {
                    handleMainImageChange(event.target.value);
                  }}
                  disabled={loading}
                  placeholder="https://..."
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-50"
                />
              </div>

              {(mainImage || mainPreview) && (
                <button
                  type="button"
                  onClick={() => handleMainImageChange("")}
                  disabled={loading}
                  className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                >
                  Xóa ảnh đại diện
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-700">Bộ ảnh phụ</h3>

            <p className="mt-1 text-xs text-slate-400">
              Có thể thêm nhiều ảnh và thay đổi thứ tự hiển thị.
            </p>
          </div>

          <ProductImageUpload
            onSelected={handleAdditionalImageSelected}
            disabled={loading}
          />

          {additionalImages.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                Chưa có ảnh phụ
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Chọn ảnh để tạo bộ ảnh sản phẩm.
              </p>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {additionalImages.map((image, index) => (
                <div
                  key={image.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="relative aspect-square bg-slate-50">
                    <img
                      src={image.previewUrl || image.url}
                      alt={`Ảnh phụ ${index + 1}`}
                      className="h-full w-full object-contain"
                    />

                    <span className="absolute left-2 top-2 rounded-md bg-slate-900/70 px-2 py-1 text-xs font-medium text-white">
                      {index + 1}
                    </span>

                    {image.file && (
                      <span className="absolute bottom-2 left-2 rounded-md bg-amber-500 px-2 py-1 text-xs font-medium text-white">
                        Chưa lưu
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 p-2">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => moveAdditionalImage(index, -1)}
                        disabled={loading || index === 0}
                        aria-label="Di chuyển ảnh lên"
                        className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                      >
                        ←
                      </button>

                      <button
                        type="button"
                        onClick={() => moveAdditionalImage(index, 1)}
                        disabled={
                          loading || index === additionalImages.length - 1
                        }
                        aria-label="Di chuyển ảnh xuống"
                        className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                      >
                        →
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeAdditionalImage(index)}
                      disabled={loading}
                      className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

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

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <p className="text-xs text-slate-400">
          {additionalImages.length} ảnh phụ
        </p>

        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={loading || !hasChanges}
          className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Đang upload và lưu..." : "Lưu hình ảnh"}
        </button>
      </div>
    </section>
  );
}
