import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const startTime = Date.now();

  try {
    const result = await db.query(`
      SELECT
        NOW() AS server_time,
        current_database() AS database_name,
        current_user AS database_user,
        version() AS postgres_version
    `);

    return NextResponse.json(
      {
        success: true,
        message: "Kết nối PostgreSQL thành công",
        data: {
          database: result.rows[0].database_name,
          serverTime: result.rows[0].server_time,
          databaseUser: result.rows[0].database_user,
          postgresVersion: result.rows[0].postgres_version,
          responseTime: `${Date.now() - startTime}ms`,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[DB HEALTH CHECK ERROR]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể kết nối PostgreSQL",
        responseTime: `${Date.now() - startTime}ms`,
      },
      { status: 503 },
    );
  }
}
