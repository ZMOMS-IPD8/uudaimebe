import "server-only";

import argon2 from "argon2";

/**
 * Mã hóa mật khẩu bằng Argon2id.
 * Đồng bộ thông số với hash đã tạo trong Supabase.
 */
export async function hashPassword(password: string): Promise<string> {
  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Mật khẩu phải có ít nhất 8 ký tự");
  }

  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

/**
 * Xác minh mật khẩu với hash đã lưu trong database.
 */
export async function verifyPassword(
  passwordHash: string,
  password: string,
): Promise<boolean> {
  if (
    typeof passwordHash !== "string" ||
    typeof password !== "string" ||
    !passwordHash.startsWith("$argon2id$")
  ) {
    return false;
  }

  try {
    return await argon2.verify(passwordHash, password);
  } catch {
    return false;
  }
}
