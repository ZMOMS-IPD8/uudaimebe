import "server-only";

import { db } from "@/lib/db";
import { requireAdmin } from "./auth";

export type PaginationResult = {
  page: number;
  limit: number;
  offset: number;
};

export type PaginationMeta = PaginationResult & {
  total: number;
  totalPages: number;
};

export async function ensureAdmin() {
  return requireAdmin();
}

export async function queryRows<T>(
  sql: string,
  values: unknown[] = [],
): Promise<T[]> {
  const result = await db.query(sql, values as never[]);
  return result.rows as T[];
}

export async function queryOne<T>(
  sql: string,
  values: unknown[] = [],
): Promise<T | null> {
  const result = await db.query(sql, values as never[]);
  return (result.rows[0] as T | undefined) ?? null;
}

export async function execute(sql: string, values: unknown[] = []) {
  return db.query(sql, values as never[]);
}

export function getPagination(page = 1, limit = 20): PaginationResult {
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  const safePage = Number.isFinite(parsedPage)
    ? Math.max(1, Math.floor(parsedPage))
    : 1;

  const safeLimit = Number.isFinite(parsedLimit)
    ? Math.min(100, Math.max(1, Math.floor(parsedLimit)))
    : 20;

  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit,
  };
}

export function getPaginationMeta(
  page: number,
  limit: number,
  total: number,
): PaginationMeta {
  const pagination = getPagination(page, limit);
  const safeTotal = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;

  return {
    ...pagination,
    total: safeTotal,
    totalPages: Math.ceil(safeTotal / pagination.limit),
  };
}

export function getSearchValue(value?: string | null): string {
  return typeof value === "string" ? value.trim() : "";
}

export function getBoolean(value: unknown): boolean {
  return value === true || value === "true" || value === 1 || value === "1";
}

export function getNullableString(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const result = value.trim();
  return result.length > 0 ? result : null;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }

  return "Đã xảy ra lỗi trong quá trình xử lý.";
}

export function buildSearchCondition(
  columns: string[],
  search: string,
  startIndex = 1,
): {
  condition: string;
  values: string[];
} {
  const keyword = getSearchValue(search);

  if (!keyword || columns.length === 0) {
    return {
      condition: "",
      values: [],
    };
  }

  const parameter = `$${startIndex}`;

  return {
    condition: `(${columns
      .map((column) => `${column} ILIKE ${parameter}`)
      .join(" OR ")})`,
    values: [`%${keyword}%`],
  };
}
