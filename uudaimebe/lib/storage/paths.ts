import { randomUUID } from "crypto";

import {
  STORAGE_ALLOWED_TYPES,
  STORAGE_CATEGORIES,
  type StorageModule,
} from "./config";

type CreateStoragePathInput = {
  module: StorageModule;
  category: string;
  fileName: string;
  contentType: keyof typeof STORAGE_ALLOWED_TYPES;
};

function slugifyFileName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function createStoragePath({
  module,
  category,
  fileName,
  contentType,
}: CreateStoragePathInput) {
  if (!STORAGE_CATEGORIES[module]?.includes(category)) {
    throw new Error("Danh mục lưu trữ không hợp lệ.");
  }

  const extension = STORAGE_ALLOWED_TYPES[contentType];
  const baseName = slugifyFileName(fileName.replace(/\.[^.]+$/, "")) || "image";
  const uniqueName = `${baseName}-${randomUUID()}.${extension}`;

  return `${module}/${category}/${uniqueName}`;
}
