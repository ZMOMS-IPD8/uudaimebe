"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

type Props = {
  templateId: string;
  templateSlug: string;
  initialCardImage: string | null;
  initialCoverImage: string | null;
  onUpdated: (images: {
    anh_the: string | null;
    anh_bia: string | null;
  }) => void;
};

type ImageField = "anh_the" | "anh_bia";

type UploadResponse = {
  success: boolean;
  message?: string;
  data?: {
    bucket: string;
    path: string;
    url: string;
  };
};

type ImageState = {
  url: string;
  file: File | null;
  dirty: boolean;
  cleared: boolean;
  originalSize: number | null;
};

const MAX_SOURCE_SIZE = 20 * 1024 * 1024;
const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const IMAGE_CONFIG: Record<
  ImageField,
  {
    maxWidth: number;
    maxHeight: number;
  }
> = {
  anh_the: {
    maxWidth: 1600,
    maxHeight: 1600,
  },
  anh_bia: {
    maxWidth: 1920,
    maxHeight: 1200,
  },
};

function createImageState(value: string | null): ImageState {
  return {
    url: value ?? "",
    file: null,
    dirty: false,
    cleared: false,
    originalSize: null,
  };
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

function formatFileSize(size: number) {
  if (size < 1024) return `${size} B`;

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

function createOptimizedFile(
  blob: Blob,
  originalFile: File,
  field: ImageField,
) {
  const baseName = originalFile.name.replace(/\.[^.]+$/, "");

  return new File([blob], `${baseName}-${field}.webp`, {
    type: "image/webp",
    lastModified: Date.now(),
  });
}

function loadImage(file: File): Promise<{
  image: HTMLImageElement;
  objectUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      resolve({
        image,
        objectUrl,
      });
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Không thể đọc hình ảnh. File có thể bị lỗi."));
    };

    image.src = objectUrl;
  });
}

function canvasToBlob(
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

async function optimizeImage(file: File, field: ImageField): Promise<File> {
  const { image, objectUrl } = await loadImage(file);

  try {
    const config = IMAGE_CONFIG[field];

    const width = image.naturalWidth;
    const height = image.naturalHeight;

    if (!width || !height) {
      throw new Error("Kích thước hình ảnh không hợp lệ.");
    }

    const scale = Math.min(
      1,
      config.maxWidth / width,
      config.maxHeight / height,
    );

    const outputWidth = Math.max(1, Math.round(width * scale));
    const outputHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");

    canvas.width = outputWidth;
    canvas.height = outputHeight;

    const context = canvas.getContext("2d", {
      alpha: true,
    });

    if (!context) {
      throw new Error("Không thể khởi tạo bộ xử lý hình ảnh.");
    }

    context.drawImage(image, 0, 0, outputWidth, outputHeight);

    const qualities = [0.82, 0.75, 0.68, 0.6, 0.52];

    let optimizedBlob: Blob | null = null;

    for (const quality of qualities) {
      const blob = await canvasToBlob(canvas, quality);

      optimizedBlob = blob;

      if (blob.size <= MAX_UPLOAD_SIZE) {
        break;
      }
    }

    if (!optimizedBlob || optimizedBlob.size > MAX_UPLOAD_SIZE) {
      throw new Error(
        "Ảnh vẫn vượt quá 5MB sau khi tối ưu. Vui lòng chọn ảnh khác.",
      );
    }

    return createOptimizedFile(optimizedBlob, file, field);
  } finally {
    URL.revokeObjectURL(objectUrl);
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

  const result = value as UploadResponse;

  return (
    result.success === true &&
    typeof result.data?.url === "string" &&
    result.data.url.length > 0
  );
}

export default function CardTemplateImages({
  templateId,
  templateSlug,
  initialCardImage,
  initialCoverImage,
  onUpdated,
}: Props) {
  const [cardImage, setCardImage] = useState<ImageState>(() =>
    createImageState(initialCardImage),
  );

  const [coverImage, setCoverImage] = useState<ImageState>(() =>
    createImageState(initialCoverImage),
  );

  const [loading, setLoading] = useState(false);

  const [optimizingField, setOptimizingField] = useState<ImageField | null>(
    null,
  );

  const [uploadingField, setUploadingField] = useState<ImageField | null>(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const cardFileRef = useRef<HTMLInputElement>(null);
  const coverFileRef = useRef<HTMLInputElement>(null);

  const previewUrlsRef = useRef<Record<ImageField, string | null>>({
    anh_the: null,
    anh_bia: null,
  });

  const savingRef = useRef(false);

  const busy = loading || optimizingField !== null;

  useEffect(() => {
    return () => {
      Object.values(previewUrlsRef.current).forEach((url) => {
        if (url) {
          URL.revokeObjectURL(url);
        }
      });

      previewUrlsRef.current.anh_the = null;
      previewUrlsRef.current.anh_bia = null;
    };
  }, []);

  function getImageState(field: ImageField) {
    return field === "anh_the" ? cardImage : coverImage;
  }

  function getFileRef(field: ImageField) {
    return field === "anh_the" ? cardFileRef : coverFileRef;
  }

  function replaceImage(field: ImageField, value: ImageState) {
    const previousUrl = previewUrlsRef.current[field];

    if (previousUrl && previousUrl !== value.url) {
      URL.revokeObjectURL(previousUrl);
    }

    previewUrlsRef.current[field] = value.url.startsWith("blob:")
      ? value.url
      : null;

    if (field === "anh_the") {
      setCardImage(value);
    } else {
      setCoverImage(value);
    }
  }

  function clearFileInput(field: ImageField) {
    const input = getFileRef(field).current;

    if (input) {
      input.value = "";
    }
  }

  function handleUrlChange(field: ImageField, value: string) {
    replaceImage(field, {
      url: value,
      file: null,
      dirty: true,
      cleared: value.trim() === "",
      originalSize: null,
    });

    clearFileInput(field);

    setError("");
    setMessage("");
  }

  function handleClear(field: ImageField) {
    replaceImage(field, {
      url: "",
      file: null,
      dirty: true,
      cleared: true,
      originalSize: null,
    });

    clearFileInput(field);

    setError("");
    setMessage("");
  }

  async function handleFileSelect(field: ImageField, file?: File) {
    if (!file || busy || savingRef.current) return;

    setError("");
    setMessage("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      clearFileInput(field);
      setError("Chỉ hỗ trợ hình ảnh JPG, PNG và WEBP.");
      return;
    }

    if (file.size <= 0 || file.size > MAX_SOURCE_SIZE) {
      clearFileInput(field);
      setError("Ảnh gốc phải lớn hơn 0 và không quá 20MB.");
      return;
    }

    setOptimizingField(field);

    try {
      const optimizedFile = await optimizeImage(file, field);
      const previewUrl = URL.createObjectURL(optimizedFile);

      replaceImage(field, {
        url: previewUrl,
        file: optimizedFile,
        dirty: true,
        cleared: false,
        originalSize: file.size,
      });
    } catch (err) {
      clearFileInput(field);

      setError(
        err instanceof Error ? err.message : "Không thể tối ưu hình ảnh.",
      );
    } finally {
      setOptimizingField(null);
    }
  }

  async function uploadImage(field: ImageField, file: File): Promise<string> {
    if (!templateSlug.trim()) {
      throw new Error("Không tìm thấy slug của mẫu thẻ.");
    }

    if (file.type !== "image/webp") {
      throw new Error("Ảnh chưa được tối ưu sang định dạng WebP.");
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_SIZE) {
      throw new Error("Ảnh sau tối ưu phải lớn hơn 0 và không vượt quá 5MB.");
    }

    const formData = new FormData();

    formData.append("file", file);
    formData.append("module", "mau-the-thanh-vien");
    formData.append("category", field === "anh_the" ? "anh-the" : "anh-bia");
    formData.append("folder", templateSlug);
    formData.append("fileName", file.name);

    const response = await fetch("/api/upload", {
      method: "POST",
      credentials: "same-origin",
      body: formData,
    });

    const result: unknown = await response.json();

    if (!response.ok || !isUploadResponse(result)) {
      throw new Error(
        getErrorMessage(result, "Không thể tải hình ảnh lên Storage."),
      );
    }

    return result.data!.url;
  }

  async function handleSave() {
    if (savingRef.current || busy) return;

    if (!cardImage.dirty && !coverImage.dirty) {
      setMessage("Không có thay đổi hình ảnh.");
      setError("");
      return;
    }

    if (!templateSlug.trim()) {
      setError("Không tìm thấy slug của mẫu thẻ.");
      setMessage("");
      return;
    }

    if (
      (cardImage.dirty &&
        !cardImage.file &&
        !validateImageUrl(cardImage.url)) ||
      (coverImage.dirty &&
        !coverImage.file &&
        !validateImageUrl(coverImage.url))
    ) {
      setError("Vui lòng kiểm tra lại đường dẫn hình ảnh.");
      setMessage("");
      return;
    }

    savingRef.current = true;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const updatedImages: Partial<Record<ImageField, string | null>> = {};

      if (cardImage.dirty) {
        if (cardImage.cleared || !cardImage.url.trim()) {
          updatedImages.anh_the = null;
        } else if (cardImage.file) {
          setUploadingField("anh_the");

          updatedImages.anh_the = await uploadImage("anh_the", cardImage.file);
        } else {
          updatedImages.anh_the = cardImage.url.trim();
        }
      }

      if (coverImage.dirty) {
        if (coverImage.cleared || !coverImage.url.trim()) {
          updatedImages.anh_bia = null;
        } else if (coverImage.file) {
          setUploadingField("anh_bia");

          updatedImages.anh_bia = await uploadImage("anh_bia", coverImage.file);
        } else {
          updatedImages.anh_bia = coverImage.url.trim();
        }
      }

      setUploadingField(null);

      const response = await fetch(
        `/api/quan-tri/mau-the-thanh-vien/${templateId}/hinh-anh`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "same-origin",
          cache: "no-store",
          body: JSON.stringify(updatedImages),
        },
      );

      const result: unknown = await response.json();

      if (
        !response.ok ||
        !result ||
        typeof result !== "object" ||
        !("success" in result) ||
        result.success !== true
      ) {
        throw new Error(
          getErrorMessage(result, "Không thể cập nhật hình ảnh."),
        );
      }

      const finalCardImage =
        updatedImages.anh_the !== undefined
          ? updatedImages.anh_the
          : cardImage.url || null;

      const finalCoverImage =
        updatedImages.anh_bia !== undefined
          ? updatedImages.anh_bia
          : coverImage.url || null;

      replaceImage("anh_the", createImageState(finalCardImage));
      replaceImage("anh_bia", createImageState(finalCoverImage));

      clearFileInput("anh_the");
      clearFileInput("anh_bia");

      onUpdated({
        anh_the: finalCardImage,
        anh_bia: finalCoverImage,
      });

      setMessage("Cập nhật hình ảnh mẫu thẻ thành công.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi cập nhật hình ảnh.",
      );
    } finally {
      savingRef.current = false;
      setLoading(false);
      setUploadingField(null);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:cursor-not-allowed disabled:bg-slate-50";

  function renderImageField(
    field: ImageField,
    title: string,
    image: ImageState,
    inputRef: RefObject<HTMLInputElement | null>,
    previewClass: string,
  ) {
    const isOptimizing = optimizingField === field;
    const isUploading = uploadingField === field;

    return (
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor={`${field}-url`}
            className="text-sm font-semibold text-slate-700"
          >
            {title}
          </label>

          {image.url && (
            <button
              type="button"
              onClick={() => handleClear(field)}
              disabled={busy}
              className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
            >
              Xóa ảnh
            </button>
          )}
        </div>

        <input
          id={`${field}-url`}
          name={`${field}-url`}
          type="url"
          value={image.url.startsWith("blob:") ? "" : image.url}
          onChange={(event) => handleUrlChange(field, event.target.value)}
          className={inputClass}
          placeholder="Dán đường dẫn ảnh https://..."
          disabled={busy}
        />

        <div className="mt-3">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={(event) => {
              void handleFileSelect(field, event.target.files?.[0]);
            }}
            className="block w-full cursor-pointer text-sm text-slate-500 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
          />

          <p className="mt-1 text-xs text-slate-400">
            JPG, PNG, WEBP · Ảnh gốc tối đa 20MB · Ảnh sau nén tối đa 5MB
          </p>
        </div>

        <div className="relative mt-3 flex aspect-[1.6/1] items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
          {image.url ? (
            <img
              src={image.url}
              alt={title}
              className={previewClass}
              onError={() => {
                if (!image.file) {
                  setError(
                    `Không thể hiển thị ${title.toLowerCase()}. Vui lòng kiểm tra lại URL.`,
                  );
                }
              }}
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <span className="text-2xl">＋</span>
              <span className="text-sm">Chưa có hình ảnh</span>
            </div>
          )}

          {isOptimizing && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/85">
              <div className="text-sm font-medium text-blue-700">
                Đang tối ưu ảnh...
              </div>
            </div>
          )}
        </div>

        {image.file && (
          <div className="mt-2 space-y-1">
            <p className="truncate text-xs font-medium text-blue-700">
              {image.file.name}
            </p>

            <p className="text-xs text-slate-500">
              {image.originalSize !== null
                ? `${formatFileSize(image.originalSize)} → ${formatFileSize(image.file.size)}`
                : formatFileSize(image.file.size)}
            </p>

            {image.originalSize !== null &&
              image.originalSize > image.file.size && (
                <p className="text-xs font-medium text-emerald-700">
                  Đã giảm{" "}
                  {((1 - image.file.size / image.originalSize) * 100).toFixed(
                    1,
                  )}
                  % dung lượng
                </p>
              )}
          </div>
        )}

        {isUploading && (
          <p className="mt-2 text-xs font-medium text-blue-700">
            Đang tải ảnh lên Storage...
          </p>
        )}
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-bold text-slate-900">Hình ảnh mẫu thẻ</h2>

        <p className="mt-1 text-sm text-slate-500">
          Quản lý ảnh thẻ và ảnh bìa riêng biệt. Ảnh tải từ máy sẽ được tự động
          thu nhỏ và nén sang WebP trước khi tải lên Storage.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {renderImageField(
          "anh_the",
          "Ảnh thẻ",
          cardImage,
          cardFileRef,
          "h-full w-full object-contain",
        )}

        {renderImageField(
          "anh_bia",
          "Ảnh bìa",
          coverImage,
          coverFileRef,
          "h-full w-full object-cover",
        )}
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

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-400">
          Chỉ lưu những hình ảnh có thay đổi.
        </p>

        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={busy || (!cardImage.dirty && !coverImage.dirty)}
          className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? uploadingField
              ? "Đang tải ảnh..."
              : "Đang lưu..."
            : optimizingField
              ? "Đang tối ưu ảnh..."
              : "Lưu hình ảnh"}
        </button>
      </div>
    </section>
  );
}
