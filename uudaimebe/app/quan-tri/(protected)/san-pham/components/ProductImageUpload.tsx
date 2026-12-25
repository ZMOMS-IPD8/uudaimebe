"use client";

import { useRef, useState } from "react";

type Props = {
  onSelected: (file: File) => void;
  disabled?: boolean;
};

const MAX_ORIGINAL_SIZE = 20 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProductImageUpload({
  onSelected,
  disabled = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  function handleSelect(file?: File) {
    if (!file || disabled) return;

    setError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Chỉ hỗ trợ ảnh JPG, PNG và WEBP.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    if (file.size <= 0 || file.size > MAX_ORIGINAL_SIZE) {
      setError("Ảnh gốc phải lớn hơn 0 và không vượt quá 20MB.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    onSelected(file);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={disabled}
        onChange={(event) => {
          handleSelect(event.target.files?.[0]);
        }}
        className="block w-full cursor-pointer text-sm text-slate-500 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
      />

      <p className="mt-1 text-xs text-slate-400">
        JPG, PNG, WEBP · Ảnh gốc tối đa 20MB. Ảnh chỉ được upload lên Storage
        khi nhấn Lưu hình ảnh.
      </p>

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
