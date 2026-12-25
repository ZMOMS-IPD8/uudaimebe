import "server-only";

import { db } from "@/lib/db";
import { ensureAdmin, execute, queryOne } from "../shared";

import type {
  AdminCardTemplateInput,
  AdminCardTemplateImageInput,
  AdminTemplateProductInput,
} from "./types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validateId(id: string, label: string) {
  if (typeof id !== "string" || !UUID_REGEX.test(id)) {
    throw new Error(`${label} không hợp lệ.`);
  }
}

function validateTemplateInput(input: AdminCardTemplateInput) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Thông tin mẫu thẻ không hợp lệ.");
  }

  if (typeof input.ten_the !== "string" || !input.ten_the.trim()) {
    throw new Error("Tên thẻ không được để trống.");
  }

  if (typeof input.slug !== "string" || !input.slug.trim()) {
    throw new Error("Slug không được để trống.");
  }

  if (!Number.isSafeInteger(input.gia_niem_yet) || input.gia_niem_yet < 0) {
    throw new Error("Giá niêm yết phải là số nguyên không âm.");
  }

  if (!Number.isSafeInteger(input.gia_ban) || input.gia_ban < 0) {
    throw new Error("Giá bán phải là số nguyên không âm.");
  }

  if (input.gia_ban > input.gia_niem_yet) {
    throw new Error("Giá bán không được lớn hơn giá niêm yết.");
  }

  if (input.trang_thai !== undefined && typeof input.trang_thai !== "boolean") {
    throw new Error("Trạng thái mẫu thẻ không hợp lệ.");
  }

  if (
    input.thu_tu_hien_thi !== undefined &&
    (!Number.isSafeInteger(input.thu_tu_hien_thi) || input.thu_tu_hien_thi < 0)
  ) {
    throw new Error("Thứ tự hiển thị không hợp lệ.");
  }

  for (const field of ["mo_ta", "noi_dung_chi_tiet"] as const) {
    const value = input[field];

    if (value !== undefined && value !== null && typeof value !== "string") {
      throw new Error(`Trường ${field} không hợp lệ.`);
    }
  }
}

function normalizeText(value: string | null | undefined) {
  if (value === undefined || value === null) {
    return value;
  }

  if (typeof value !== "string") {
    throw new Error("Nội dung văn bản không hợp lệ.");
  }

  return value.trim() || null;
}

function normalizeImage(value: string | null) {
  if (value === null) {
    return null;
  }

  if (typeof value !== "string") {
    throw new Error("Đường dẫn hình ảnh không hợp lệ.");
  }

  const normalizedValue = value.trim();

  if (!normalizedValue) {
    return null;
  }

  try {
    const imageUrl = new URL(normalizedValue);

    if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:") {
      throw new Error();
    }
  } catch {
    throw new Error("Đường dẫn hình ảnh phải là URL HTTP hoặc HTTPS hợp lệ.");
  }

  return normalizedValue;
}

export async function createAdminCardTemplate(input: AdminCardTemplateInput) {
  await ensureAdmin();
  validateTemplateInput(input);

  const result = await queryOne<{ id: string }>(
    `
      INSERT INTO mau_the_thanh_vien (
        ten_the,
        slug,
        mo_ta,
        noi_dung_chi_tiet,
        gia_niem_yet,
        gia_ban,
        trang_thai,
        thu_tu_hien_thi
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING id
    `,
    [
      input.ten_the.trim(),
      input.slug.trim(),
      normalizeText(input.mo_ta),
      normalizeText(input.noi_dung_chi_tiet),
      input.gia_niem_yet,
      input.gia_ban,
      input.trang_thai ?? true,
      input.thu_tu_hien_thi ?? 0,
    ],
  );

  if (!result) {
    throw new Error("Không thể tạo mẫu thẻ.");
  }

  return result;
}

export async function updateAdminCardTemplate(
  id: string,
  input: AdminCardTemplateInput,
) {
  await ensureAdmin();
  validateId(id, "ID mẫu thẻ");
  validateTemplateInput(input);

  const values: unknown[] = [
    input.ten_the.trim(),
    input.slug.trim(),
    input.gia_niem_yet,
    input.gia_ban,
  ];

  const updates = [
    "ten_the = $1",
    "slug = $2",
    "gia_niem_yet = $3",
    "gia_ban = $4",
  ];

  const optionalFields = [
    ["mo_ta", normalizeText(input.mo_ta)],
    ["noi_dung_chi_tiet", normalizeText(input.noi_dung_chi_tiet)],
    ["trang_thai", input.trang_thai],
    ["thu_tu_hien_thi", input.thu_tu_hien_thi],
  ] as const;

  for (const [column, value] of optionalFields) {
    if (value !== undefined) {
      values.push(value);
      updates.push(`${column} = $${values.length}`);
    }
  }

  values.push(id);

  const result = await execute(
    `
      UPDATE mau_the_thanh_vien
      SET
        ${updates.join(", ")},
        ngay_cap_nhat = NOW()
      WHERE id = $${values.length}
    `,
    values,
  );

  if (!result.rowCount) {
    throw new Error("Không tìm thấy mẫu thẻ.");
  }

  return { success: true };
}

export async function updateAdminCardTemplateImages(
  id: string,
  input: AdminCardTemplateImageInput,
) {
  await ensureAdmin();
  validateId(id, "ID mẫu thẻ");

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Thông tin hình ảnh không hợp lệ.");
  }

  if (input.anh_the === undefined && input.anh_bia === undefined) {
    throw new Error("Vui lòng cung cấp hình ảnh cần cập nhật.");
  }

  if (
    input.anh_the !== undefined &&
    input.anh_the !== null &&
    typeof input.anh_the !== "string"
  ) {
    throw new Error("Ảnh thẻ không hợp lệ.");
  }

  if (
    input.anh_bia !== undefined &&
    input.anh_bia !== null &&
    typeof input.anh_bia !== "string"
  ) {
    throw new Error("Ảnh bìa không hợp lệ.");
  }

  const values: unknown[] = [];
  const updates: string[] = [];

  if (input.anh_the !== undefined) {
    values.push(normalizeImage(input.anh_the));
    updates.push(`anh_the = $${values.length}`);
  }

  if (input.anh_bia !== undefined) {
    values.push(normalizeImage(input.anh_bia));
    updates.push(`anh_bia = $${values.length}`);
  }

  values.push(id);

  const result = await execute(
    `
      UPDATE mau_the_thanh_vien
      SET
        ${updates.join(", ")},
        ngay_cap_nhat = NOW()
      WHERE id = $${values.length}
    `,
    values,
  );

  if (!result.rowCount) {
    throw new Error("Không tìm thấy mẫu thẻ.");
  }

  return { success: true };
}

export async function setAdminTemplateProducts(
  templateId: string,
  products: AdminTemplateProductInput[],
) {
  await ensureAdmin();
  validateId(templateId, "ID mẫu thẻ");

  if (!Array.isArray(products)) {
    throw new Error("Danh sách sản phẩm không hợp lệ.");
  }

  const productIds = new Set<string>();
  const normalizedProducts: AdminTemplateProductInput[] = [];

  for (const [index, product] of products.entries()) {
    if (
      !product ||
      typeof product !== "object" ||
      typeof product.san_pham_id !== "string" ||
      !UUID_REGEX.test(product.san_pham_id)
    ) {
      throw new Error(`ID sản phẩm tại vị trí ${index + 1} không hợp lệ.`);
    }

    const productId = product.san_pham_id.toLowerCase();

    if (productIds.has(productId)) {
      throw new Error("Không được thêm trùng một sản phẩm vào mẫu thẻ.");
    }

    productIds.add(productId);

    if (!Number.isSafeInteger(product.so_luong) || product.so_luong < 1) {
      throw new Error("Số lượng sản phẩm phải là số nguyên lớn hơn 0.");
    }

    if (
      product.thu_tu_hien_thi !== undefined &&
      (!Number.isSafeInteger(product.thu_tu_hien_thi) ||
        product.thu_tu_hien_thi < 0)
    ) {
      throw new Error("Thứ tự hiển thị sản phẩm không hợp lệ.");
    }

    if (
      product.trang_thai !== undefined &&
      typeof product.trang_thai !== "boolean"
    ) {
      throw new Error("Trạng thái sản phẩm không hợp lệ.");
    }

    normalizedProducts.push({
      san_pham_id: productId,
      so_luong: product.so_luong,
      thu_tu_hien_thi: product.thu_tu_hien_thi ?? index,
      trang_thai: product.trang_thai ?? true,
    });
  }

  const client = await db.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const templateResult = await client.query(
      `
        SELECT id
        FROM mau_the_thanh_vien
        WHERE id = $1
        FOR UPDATE
      `,
      [templateId],
    );

    if (templateResult.rowCount === 0) {
      throw new Error("Không tìm thấy mẫu thẻ.");
    }

    if (normalizedProducts.length > 0) {
      const productResult = await client.query(
        `
          SELECT id
          FROM san_pham
          WHERE id = ANY($1::uuid[])
          FOR SHARE
        `,
        [[...productIds]],
      );

      const existingProductIds = new Set(
        productResult.rows.map((row: { id: string }) => row.id.toLowerCase()),
      );

      const missingProductIds = [...productIds].filter(
        (productId) => !existingProductIds.has(productId),
      );

      if (missingProductIds.length > 0) {
        throw new Error(
          "Một hoặc nhiều sản phẩm không tồn tại. Vui lòng tải lại danh sách sản phẩm.",
        );
      }
    }

    await client.query(
      `
        DELETE FROM san_pham_trong_mau_the
        WHERE mau_the_id = $1
      `,
      [templateId],
    );

    for (const product of normalizedProducts) {
      await client.query(
        `
          INSERT INTO san_pham_trong_mau_the (
            mau_the_id,
            san_pham_id,
            so_luong,
            thu_tu_hien_thi,
            trang_thai
          )
          VALUES ($1,$2,$3,$4,$5)
        `,
        [
          templateId,
          product.san_pham_id,
          product.so_luong,
          product.thu_tu_hien_thi,
          product.trang_thai,
        ],
      );
    }

    await client.query(
      `
        UPDATE mau_the_thanh_vien
        SET ngay_cap_nhat = NOW()
        WHERE id = $1
      `,
      [templateId],
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return { success: true };
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    throw error;
  } finally {
    client.release();
  }
}
