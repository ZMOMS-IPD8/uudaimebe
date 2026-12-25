export const STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET || "zmoms-assets";

export const STORAGE_MAX_FILE_SIZE = 5 * 1024 * 1024;

export const STORAGE_ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export type StorageModule =
  | "mau-the-thanh-vien"
  | "san-pham"
  | "thanh-vien"
  | "nhan-vien"
  | "he-thong";

export const STORAGE_CATEGORIES: Record<StorageModule, string[]> = {
  "mau-the-thanh-vien": ["anh-the", "anh-bia"],
  "san-pham": ["anh-chinh", "anh-phu"],
  "thanh-vien": ["anh-dai-dien"],
  "nhan-vien": ["anh-dai-dien"],
  "he-thong": ["logo", "banner"],
};
