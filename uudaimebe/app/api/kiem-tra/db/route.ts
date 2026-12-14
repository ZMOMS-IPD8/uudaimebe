import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const startedAt = Date.now();

  try {
    console.log("[DB DEBUG] Starting database connection test...");

    const result = await db.query(
      `SELECT
        current_database() AS database,
        current_user AS database_user,
        NOW() AS server_time,
        version() AS postgres_version`,
    );

    const duration = Date.now() - startedAt;

    console.log("[DB DEBUG] Connection successful:", {
      database: result.rows[0].database,
      duration,
    });

    return NextResponse.json({
      success: true,
      message: "Database connected successfully",
      data: {
        database: result.rows[0].database,
        databaseUser: result.rows[0].database_user,
        serverTime: result.rows[0].server_time,
        postgresVersion: result.rows[0].postgres_version,
      },
      duration: `${duration}ms`,
    });
  } catch (error: unknown) {
    const duration = Date.now() - startedAt;

    const dbError = error as {
      name?: string;
      message?: string;
      code?: string;
      severity?: string;
      detail?: string;
      hint?: string;
      routine?: string;
      address?: string;
      port?: number;
    };

    console.error("[DB DEBUG] Connection failed:", {
      name: dbError.name,
      message: dbError.message,
      code: dbError.code,
      severity: dbError.severity,
      detail: dbError.detail,
      hint: dbError.hint,
      address: dbError.address,
      port: dbError.port,
      duration,
    });

    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
        error: {
          name: dbError.name ?? "UnknownError",
          message: dbError.message ?? "Unknown database error",
          code: dbError.code ?? null,
          severity: dbError.severity ?? null,
          detail: dbError.detail ?? null,
          hint: dbError.hint ?? null,
          address: dbError.address ?? null,
          port: dbError.port ?? null,
        },
        duration: `${duration}ms`,
      },
      { status: 500 },
    );
  }
}
