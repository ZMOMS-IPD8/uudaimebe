"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import AdminPageHeader from "../../../components/common/AdminPageHeader";
import MemberFormDialog from "../../components/MemberFormDialog";
import MemberStatusDialog from "../../components/MemberStatusDialog";

import MemberActivity from "./MemberActivity";
import MemberCards from "./MemberCards";
import MemberProfile from "./MemberProfile";

import type {
  AdminMember,
  MemberApiResponse,
  MemberDetailData,
  UpdateMemberInput,
} from "../../components/member-types";

type Props = {
  memberId: string;
};

export default function AdminMemberDetail({ memberId }: Props) {
  const [data, setData] = useState<MemberDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/quan-tri/thanh-vien/${memberId}`, {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        const result =
          (await response.json()) as MemberApiResponse<MemberDetailData>;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không thể tải thông tin thành viên.",
          );
        }

        return result.data;
      })
      .then((result) => {
        if (controller.signal.aborted) return;

        setData(result);
        setError("");
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải thông tin thành viên.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [memberId, reloadKey]);

  async function handleUpdate(input: UpdateMemberInput) {
    if (!data || saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/quan-tri/thanh-vien/${memberId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(input),
      });

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Không thể cập nhật thông tin thành viên.",
        );
      }

      setEditOpen(false);
      setMessage("Cập nhật thông tin thành viên thành công.");
      setLoading(true);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể cập nhật thông tin thành viên.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange() {
    if (!data || saving) return;

    const nextStatus = !data.member.trang_thai;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/quan-tri/thanh-vien/${memberId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          trang_thai: nextStatus,
        }),
      });

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Không thể thay đổi trạng thái thành viên.",
        );
      }

      setStatusOpen(false);
      setMessage(nextStatus ? "Đã mở khóa thành viên." : "Đã khóa thành viên.");
      setLoading(true);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể thay đổi trạng thái thành viên.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="space-y-5">
        <AdminPageHeader
          title="Chi tiết thành viên"
          description="Đang tải thông tin hồ sơ thành viên."
        />
        <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center text-sm text-slate-500">
          Đang tải dữ liệu...
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-5">
        <AdminPageHeader
          title="Chi tiết thành viên"
          description="Không thể tải hồ sơ thành viên."
        />
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5">
          <p className="text-sm text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              setReloadKey((current) => current + 1);
            }}
            className="mt-3 text-sm font-semibold text-rose-700 underline"
          >
            Thử lại
          </button>
        </div>
        <Link
          href="/quan-tri/thanh-vien"
          className="inline-flex text-sm font-semibold text-[#D7407A]"
        >
          ← Quay lại danh sách
        </Link>
      </div>
    );
  }

  if (!data) return null;

  const member: AdminMember = data.member;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Chi tiết thành viên"
        description={`Hồ sơ và thông tin quản lý của ${member.ho_ten || "thành viên"}.`}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/quan-tri/thanh-vien"
          className="text-sm font-semibold text-slate-500 transition hover:text-[#D7407A]"
        >
          ← Quay lại danh sách thành viên
        </Link>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStatusOpen(true)}
            disabled={saving}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            {member.trang_thai ? "Khóa thành viên" : "Mở khóa thành viên"}
          </button>

          <button
            type="button"
            onClick={() => setEditOpen(true)}
            disabled={saving}
            className="rounded-xl bg-[#D7407A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bd3268] disabled:opacity-50"
          >
            Chỉnh sửa hồ sơ
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <MemberProfile member={member} />
          <MemberCards cards={data.cards} />
        </div>

        <div className="space-y-5">
          <MemberActivity member={member} />
        </div>
      </div>

      {editOpen && (
        <MemberFormDialog
          member={member}
          loading={saving}
          onClose={() => setEditOpen(false)}
          onSubmit={handleUpdate}
        />
      )}

      {statusOpen && (
        <MemberStatusDialog
          memberName={member.ho_ten}
          active={!member.trang_thai}
          loading={saving}
          onClose={() => setStatusOpen(false)}
          onConfirm={handleStatusChange}
        />
      )}
    </div>
  );
}
