import { randomUUID } from "crypto";

import {
  STORAGE_ALLOWED_TYPES,
  STORAGE_CATEGORIES,
  type StorageModule,
} from "./config";

type CreateStoragePathInput = {
  module: StorageModule;
  category: string;
  folder: string;
  fileName: string;
  contentType: keyof typeof STORAGE_ALLOWED_TYPES;
};

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function normalizeFolder(value: string) {
  const folder = slugify(value);

  if (!folder) {
    throw new Error("Folder lưu trữ không hợp lệ.");
  }

  return folder;
}

function slugifyFileName(value: string) {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "image"
  );
}

export function createStoragePath({
  module,
  category,
  folder,
  fileName,
  contentType,
}: CreateStoragePathInput) {
  if (!STORAGE_CATEGORIES[module]?.includes(category)) {
    throw new Error("Danh mục lưu trữ không hợp lệ.");
  }

  const extension = STORAGE_ALLOWED_TYPES[contentType];

  if (!extension) {
    throw new Error("Định dạng hình ảnh không hợp lệ.");
  }

  const folderName = normalizeFolder(folder);
  const baseName = slugifyFileName(fileName.replace(/\.[^.]+$/, ""));

  const uniqueName = `${baseName}-${randomUUID()}.${extension}`;

  return `${module}/${folderName}/${category}/${uniqueName}`;
}
