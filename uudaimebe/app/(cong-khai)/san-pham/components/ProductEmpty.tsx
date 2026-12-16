import Link from "next/link";
import { Gift, ArrowLeft } from "lucide-react";

export default function ProductEmpty() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#fffafd] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-pink-100 bg-white p-7 text-center shadow-sm sm:p-9">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pink-50">
          <Gift className="h-8 w-8 text-pink-500" />
        </div>

        <h1 className="mt-5 text-xl font-extrabold text-gray-900">
          Chưa có quà tặng
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Danh mục quà tặng hiện đang được cập nhật. Mẹ hãy quay lại sau nhé!
        </p>

        <Link
          href="/mau-the-thanh-vien"
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-pink-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Khám phá thẻ thành viên
        </Link>
      </div>
    </main>
  );
}
