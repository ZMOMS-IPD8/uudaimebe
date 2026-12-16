import type { SanPhamChiTiet } from "./ProductDetail";

interface ProductGalleryProps {
  productName: string;
  mainImage: string | null;
  images: string[];
  selectedImage: string | null;
  onSelectImage: (image: string) => void;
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
      [mainImage, ...images].filter((image): image is string => Boolean(image)),
    ),
  );

  return (
    <div className="space-y-4">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-gray-100 bg-gray-50">
        {selectedImage ? (
          <img
            src={selectedImage}
            alt={productName}
            className="h-full w-full object-contain p-5 sm:p-8"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-gray-300">
            <span className="text-7xl">🎁</span>
            <span className="text-sm">Chưa có hình ảnh sản phẩm</span>
          </div>
        )}

        <div className="absolute left-4 top-4 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-pink-600 shadow-sm">
          Quà tặng Cộng Đồng Bầu
        </div>
      </div>

      {displayImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {displayImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => onSelectImage(image)}
              aria-label={`Xem hình ${index + 1} của ${productName}`}
              aria-pressed={selectedImage === image}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-gray-50 transition sm:h-24 sm:w-24 ${
                selectedImage === image
                  ? "border-pink-500"
                  : "border-transparent hover:border-pink-200"
              }`}
            >
              <img
                src={image}
                alt={`${productName} - hình ${index + 1}`}
                className="h-full w-full object-contain p-2"
              />
            </button>
          ))}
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
