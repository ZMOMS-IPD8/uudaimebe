import type { SanPhamChiTiet } from "./ProductDetail";

interface ProductGalleryProps {
  productName: string;
  mainImage: string | null;
  images: string[];
  selectedImage: string | null;
  onSelectImage: (image: string) => void;
}

type MediaType = "image" | "youtube" | "video" | "unknown";

interface MediaInfo {
  type: MediaType;
  url: string | null;
  videoId: string | null;
}

function getMediaInfo(value: string | null | undefined): MediaInfo {
  const unknown: MediaInfo = {
    type: "unknown",
    url: null,
    videoId: null,
  };

  if (typeof value !== "string" || !value.trim()) {
    return unknown;
  }

  const url = value.trim();

  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();
    let videoId: string | null = null;

    if (
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtube-nocookie.com",
        "www.youtube-nocookie.com",
      ].includes(hostname)
    ) {
      videoId =
        parsed.searchParams.get("v") ||
        parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ||
        null;
    }

    if (hostname === "youtu.be" || hostname === "www.youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || null;
    }

    if (videoId) {
      return {
        type: "youtube",
        url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
        videoId,
      };
    }

    if (/\.(mp4|webm|ogg)$/i.test(parsed.pathname)) {
      return {
        type: "video",
        url,
        videoId: null,
      };
    }

    if (
      /\.(jpg|jpeg|png|webp|gif|avif|svg)$/i.test(parsed.pathname) ||
      hostname.includes("supabase.co") ||
      hostname.includes("images.unsplash.com")
    ) {
      return {
        type: "image",
        url,
        videoId: null,
      };
    }
  } catch {
    return unknown;
  }

  return unknown;
}

export function formatProductPrice(price: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price || 0);
}

export function ProductGallery({
  productName,
  mainImage,
  images,
  selectedImage,
  onSelectImage,
}: ProductGalleryProps) {
  const displayImages = Array.from(
    new Set(
      [mainImage, ...images].filter((image): image is string =>
        Boolean(image?.trim()),
      ),
    ),
  );

  const selectedMedia = getMediaInfo(selectedImage);

  return (
    <div className="space-y-4">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-gray-100 bg-gray-50">
        {selectedMedia.type === "image" && selectedMedia.url && (
          <img
            src={selectedMedia.url}
            alt={productName}
            className="h-full w-full object-contain p-5 sm:p-8"
          />
        )}

        {selectedMedia.type === "youtube" &&
          selectedMedia.url &&
          selectedMedia.videoId && (
            <iframe
              key={selectedMedia.videoId}
              src={`${selectedMedia.url}?autoplay=1&mute=1&loop=1&playlist=${encodeURIComponent(selectedMedia.videoId)}&controls=0&modestbranding=1&rel=0&playsinline=1&iv_load_policy=3&disablekb=1`}
              title={`Video ${productName}`}
              className="absolute inset-0 h-full w-full border-0"
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          )}

        {selectedMedia.type === "video" && selectedMedia.url && (
          <video
            key={selectedMedia.url}
            src={selectedMedia.url}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-contain"
          />
        )}

        {selectedMedia.type === "unknown" && (
          <div className="flex flex-col items-center gap-3 text-gray-300">
            <span className="text-7xl">🎁</span>
            <span className="text-sm">
              Chưa có hình ảnh hoặc video sản phẩm
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-pink-600 shadow-sm">
          Quà tặng Cộng Đồng Bầu
        </div>
      </div>

      {displayImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {displayImages.map((image, index) => {
            const media = getMediaInfo(image);

            return (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => onSelectImage(image)}
                aria-label={`Xem nội dung ${index + 1} của ${productName}`}
                aria-pressed={selectedImage === image}
                className={`relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 bg-gray-50 transition sm:h-24 sm:w-24 ${
                  selectedImage === image
                    ? "border-pink-500"
                    : "border-transparent hover:border-pink-200"
                }`}
              >
                {media.type === "image" && media.url && (
                  <img
                    src={media.url}
                    alt={`${productName} - hình ${index + 1}`}
                    className="h-full w-full object-contain p-2"
                  />
                )}

                {media.type === "youtube" && (
                  <div className="flex flex-col items-center gap-1 text-pink-600">
                    <span className="text-2xl">▶</span>
                    <span className="text-[9px] font-bold">VIDEO</span>
                  </div>
                )}

                {media.type === "video" && (
                  <div className="flex flex-col items-center gap-1 text-pink-600">
                    <span className="text-2xl">▶</span>
                    <span className="text-[9px] font-bold">VIDEO</span>
                  </div>
                )}

                {media.type === "unknown" && (
                  <span className="text-2xl">🎁</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface ProductInfoRowProps {
  label: string;
  value: string;
}

export function ProductInfoRow({ label, value }: ProductInfoRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-4 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-right text-sm font-medium text-gray-800">
        {value}
      </span>
    </div>
  );
}

interface ProductPriceProps {
  product: SanPhamChiTiet;
}

export function ProductPrice({ product }: ProductPriceProps) {
  return (
    <div className="rounded-2xl bg-pink-50 p-5 sm:p-6">
      <p className="text-sm font-medium text-gray-500">Giá trị sản phẩm</p>

      <p className="mt-2 text-3xl font-bold text-pink-600 sm:text-4xl">
        {formatProductPrice(product.gia_niem_yet)}
      </p>

      <p className="mt-2 text-xs leading-5 text-gray-500">
        Giá trị niêm yết tham khảo của sản phẩm.
      </p>
    </div>
  );
}
