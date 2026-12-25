import AdminStatusBadge from "../../components/common/AdminStatusBadge";

type Props = {
  active: boolean;
};

export default function CardTemplateStatusBadge({ active }: Props) {
  return (
    <AdminStatusBadge
      active={active}
      label={active ? "Đang hoạt động" : "Ngừng hoạt động"}
      variant="dot"
    />
  );
}
