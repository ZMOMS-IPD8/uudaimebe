import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin.storage.listBuckets();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: "Supabase Storage connected successfully",
      buckets: data.map((bucket) => ({
        name: bucket.name,
        public: bucket.public,
      })),
    });
  } catch (error) {
    console.error("[STORAGE DEBUG]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Storage connection failed",
      },
      { status: 500 },
    );
  }
}
