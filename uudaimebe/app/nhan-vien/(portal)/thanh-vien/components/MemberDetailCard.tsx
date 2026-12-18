type MemberDetailCardProps = {
  hoTen: string;
  soDienThoai: string;
  nhanVienPhuTrach?: {
    ho_ten: string;
  } | null;
};

export default function MemberDetailCard({
  hoTen,
  soDienThoai,
  nhanVienPhuTrach,
}: MemberDetailCardProps) {
  return (
    <div className="mt-3 rounded-lg border border-current/10 bg-white/70 p-3">
      <p className="font-semibold">{hoTen}</p>
      <p className="mt-1 text-xs">{soDienThoai}</p>

      {nhanVienPhuTrach && (
        <p className="mt-2 text-xs">
          Nhân viên phụ trách: <strong>{nhanVienPhuTrach.ho_ten}</strong>
        </p>
      )}
    </div>
  );
}
