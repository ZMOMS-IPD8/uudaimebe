import { connection, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/admin-api";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  STORAGE_ALLOWED_TYPES,
  STORAGE_BUCKET,
  STORAGE_CATEGORIES,
  STORAGE_MAX_FILE_SIZE,
  type StorageModule,
} from "@/lib/storage/config";
import { createStoragePath } from "@/lib/storage/paths";

export async function POST(request: Request) {
  await connection();

  const { error } = await requireAdminApi();

  if (error) return error;

  try {
    const formData = await request.formData();

    const file = formData.get("file");
    const storageModuleValue = formData.get("module");
    const category = formData.get("category");
    const folder = formData.get("folder");
    const fileName = formData.get("fileName");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Vui lòng chọn hình ảnh." },
        { status: 400 },
      );
    }

    if (
      typeof storageModuleValue !== "string" ||
      !Object.prototype.hasOwnProperty.call(
        STORAGE_CATEGORIES,
        storageModuleValue,
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Module lưu trữ không hợp lệ." },
        { status: 400 },
      );
    }

    const storageModule = storageModuleValue as StorageModule;

    if (typeof category !== "string" || !category.trim()) {
      return NextResponse.json(
        { success: false, message: "Thiếu danh mục lưu trữ." },
        { status: 400 },
      );
    }

    if (!STORAGE_CATEGORIES[storageModule].includes(category)) {
      return NextResponse.json(
        { success: false, message: "Danh mục lưu trữ không hợp lệ." },
        { status: 400 },
      );
    }

    if (typeof folder !== "string" || !folder.trim()) {
      return NextResponse.json(
        { success: false, message: "Thiếu folder lưu trữ." },
        { status: 400 },
      );
    }

    if (folder.trim().length > 200) {
      return NextResponse.json(
        { success: false, message: "Tên folder vượt quá giới hạn." },
        { status: 400 },
      );
    }

    if (
      !Object.prototype.hasOwnProperty.call(STORAGE_ALLOWED_TYPES, file.type)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Chỉ hỗ trợ ảnh JPG, PNG và WEBP.",
        },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > STORAGE_MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "Dung lượng ảnh phải lớn hơn 0 và không quá 5MB.",
        },
        { status: 400 },
      );
    }

    const safeFileName =
      typeof fileName === "string" && fileName.trim()
        ? fileName.trim()
        : file.name;

    const path = createStoragePath({
      module: storageModule,
      category,
      folder,
      fileName: safeFileName,
      contentType: file.type as keyof typeof STORAGE_ALLOWED_TYPES,
    });

    const { error: uploadError } = await supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .upload(path, file, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      console.error("[STORAGE UPLOAD]", uploadError);

      return NextResponse.json(
        {
          success: false,
          message: "Không thể tải ảnh lên Storage. Vui lòng kiểm tra bucket.",
        },
        { status: 500 },
      );
    }

    const { data } = supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(path);

    return NextResponse.json(
      {
        success: true,
        data: {
          bucket: STORAGE_BUCKET,
          path,
          url: data.publicUrl,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("[STORAGE UPLOAD]", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Đã xảy ra lỗi khi tải hình ảnh lên.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
