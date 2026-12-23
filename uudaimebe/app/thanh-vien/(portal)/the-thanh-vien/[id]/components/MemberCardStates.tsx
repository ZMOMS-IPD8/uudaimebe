import Link from "next/link";

type LoadingProps = {
  type: "loading";
};

type NotFoundProps = {
  type: "not-found";
};

type ErrorProps = {
  type: "error";
  message: string;
  onRetry: () => void;
};

type Props = LoadingProps | NotFoundProps | ErrorProps;

export default function MemberCardStates(props: Props) {
  if (props.type === "loading") {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-7 w-48 rounded bg-[#F1F2F5]" />
        <div className="h-56 rounded-2xl bg-[#F1F2F5]" />
        <div className="h-40 rounded-2xl bg-[#F1F2F5]" />
        <div className="h-64 rounded-2xl bg-[#F1F2F5]" />
      </div>
    );
  }

  if (props.type === "not-found") {
    return (
      <div className="rounded-2xl border border-[#E7E7EC] bg-white px-5 py-14 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0F5] text-3xl text-[#D7407A]">
          ♡
        </div>

        <h2 className="mt-5 text-lg font-bold text-[#20212A]">
          Không tìm thấy thẻ thành viên
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#9294A0]">
          Thẻ không tồn tại, chưa được kích hoạt hoặc không thuộc tài khoản
          thành viên của bạn.
        </p>

        <Link
          href="/thanh-vien/the-thanh-vien"
          className="mt-5 inline-flex rounded-xl bg-[#D7407A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#C33169]"
        >
          Quay lại danh sách thẻ
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
      <p className="font-semibold text-red-700">Không thể tải chi tiết thẻ</p>

      <p className="mt-1 text-sm leading-6 text-red-600">
        {props.message || "Đã xảy ra lỗi khi tải dữ liệu."}
      </p>

      <button
        type="button"
        onClick={props.onRetry}
        className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
      >
        Thử tải lại
      </button>
    </div>
  );
}
