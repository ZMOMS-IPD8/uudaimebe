import "server-only";

import { randomUUID } from "node:crypto";
import { Buffer } from "node:buffer";

import { db } from "@/lib/db";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getCurrentStaff } from "./auth";

const STORAGE_BUCKET = "uudaimebe-media";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

type ImageInfo = {
  extension: "jpg" | "png" | "webp";
  contentType: "image/jpeg" | "image/png" | "image/webp";
};

export class ActivateMemberCardError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 400, code = "ACTIVATION_ERROR") {
    super(message);
    this.name = "ActivateMemberCardError";
    this.status = status;
    this.code = code;
  }
}

export type MemberPhoneCheckResult = {
  code:
    | "CHUA_DANG_KY"
    | "SO_DIEN_THOAI_KHONG_PHAI_TAI_KHOAN_THANH_VIEN"
    | "CHUA_HOAN_TAT_HO_SO"
    | "TAI_KHOAN_KHONG_HOAT_DONG"
    | "THANH_VIEN_NGUNG_HOAT_DONG"
    | "CHUA_CO_NGUOI_PHU_TRACH"
    | "NGUOI_PHU_TRACH_HIEN_TAI"
    | "DA_CO_NGUOI_PHU_TRACH_KHAC";

  message: string;
  coTheTiepTuc: boolean;

  thanhVien?: {
    id: string;
    ho_ten: string;
    so_dien_thoai: string;
    nhan_vien_phu_trach_id: string | null;
    nguoi_phu_trach?: {
      id: string;
      ho_ten: string;
      so_dien_thoai: string | null;
    } | null;
  };
};

export type ActiveCardTemplate = {
  id: string;
  ma_the: string;
  ten_the: string;
  mo_ta: string | null;
  anh_the: string | null;
  anh_bia: string | null;
  slug: string;
  gia_niem_yet: string;
  gia_ban: string;
  thu_tu_hien_thi: number | null;
  noi_dung_chi_tiet: string | null;
};

export type ActivateMemberCardInput = {
  soDienThoai: string;
  mauTheId: string;
  ghiChu?: string | null;
  anhMinhChung: File;
};

export type ActivateMemberCardResult = {
  thanhVienId: string;
  theThanhVienId: string;
  mauTheId: string;
  tenThe: string;
  anhMinhChung: string;
  nhanVienPhuTrachMoi: boolean;
  ngayKichHoat: Date;
  soLuongQuyenLoi: number;
};

export type InitializeCardEntitlementsResult = {
  theThanhVienId: string;
  soLuongQuyenLoi: number;
  daKhoiTaoTruocDo: boolean;
};

function isValidUUID(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function isValidVietnamesePhone(value: string) {
  return /^0[35789]\d{8}$/.test(value);
}

function validateImageHeader(bytes: Buffer): ImageInfo | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return {
      extension: "jpg",
      contentType: "image/jpeg",
    };
  }

  if (
    bytes.length >= 8 &&
    bytes
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return {
      extension: "png",
      contentType: "image/png",
    };
  }

  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return {
      extension: "webp",
      contentType: "image/webp",
    };
  }

  return null;
}

async function removeUploadedImage(path: string) {
  try {
    const { error } = await supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .remove([path]);

    if (error) {
      console.error("[ACTIVATION_IMAGE_CLEANUP_ERROR]", error);
    }
  } catch (error) {
    console.error("[ACTIVATION_IMAGE_CLEANUP_ERROR]", error);
  }
}

export async function checkMemberPhone(
  soDienThoai: string,
): Promise<MemberPhoneCheckResult> {
  const staff = await getCurrentStaff();

  if (!staff) {
    throw new ActivateMemberCardError(
      "Bạn không có quyền thực hiện thao tác này.",
      401,
      "UNAUTHORIZED",
    );
  }

  const phone = String(soDienThoai ?? "").trim();

  if (!isValidVietnamesePhone(phone)) {
    throw new ActivateMemberCardError(
      "Số điện thoại không hợp lệ.",
      400,
      "INVALID_PHONE",
    );
  }

  const result = await db.query(
    `
      SELECT
        tk.id AS tai_khoan_id,
        tk.vai_tro,
        tk.ho_ten,
        tk.so_dien_thoai,
        tk.trang_thai AS tai_khoan_trang_thai,
        tv.id AS thanh_vien_id,
        tv.trang_thai AS thanh_vien_trang_thai,
        tv.nhan_vien_phu_trach_id,
        nv.ho_ten AS nguoi_phu_trach_ho_ten,
        nv.so_dien_thoai AS nguoi_phu_trach_so_dien_thoai
      FROM public.tai_khoan tk
      LEFT JOIN public.thanh_vien tv
        ON tv.tai_khoan_id = tk.id
      LEFT JOIN public.tai_khoan nv
        ON nv.id = tv.nhan_vien_phu_trach_id
      WHERE tk.so_dien_thoai = $1
      LIMIT 1
    `,
    [phone],
  );

  if (result.rows.length === 0) {
    return {
      code: "CHUA_DANG_KY",
      message:
        "Số điện thoại chưa có tài khoản. Vui lòng hướng dẫn khách hàng đăng ký tài khoản thành viên trước khi kích hoạt thẻ.",
      coTheTiepTuc: false,
    };
  }

  const member = result.rows[0];

  if (member.vai_tro !== "member") {
    return {
      code: "SO_DIEN_THOAI_KHONG_PHAI_TAI_KHOAN_THANH_VIEN",
      message: "Số điện thoại này không thuộc tài khoản thành viên.",
      coTheTiepTuc: false,
    };
  }

  if (!member.tai_khoan_trang_thai) {
    return {
      code: "TAI_KHOAN_KHONG_HOAT_DONG",
      message: "Tài khoản khách hàng hiện không hoạt động.",
      coTheTiepTuc: false,
    };
  }

  if (!member.thanh_vien_id) {
    return {
      code: "CHUA_HOAN_TAT_HO_SO",
      message:
        "Tài khoản đã tồn tại nhưng chưa có hồ sơ thành viên. Vui lòng hướng dẫn khách hàng hoàn tất đăng ký.",
      coTheTiepTuc: false,
    };
  }

  const thanhVien = {
    id: member.thanh_vien_id,
    ho_ten: member.ho_ten,
    so_dien_thoai: member.so_dien_thoai,
    nhan_vien_phu_trach_id: member.nhan_vien_phu_trach_id,
  };

  if (!member.thanh_vien_trang_thai) {
    return {
      code: "THANH_VIEN_NGUNG_HOAT_DONG",
      message: "Hồ sơ thành viên hiện không hoạt động.",
      coTheTiepTuc: false,
      thanhVien,
    };
  }

  if (!member.nhan_vien_phu_trach_id) {
    return {
      code: "CHUA_CO_NGUOI_PHU_TRACH",
      message:
        "Khách hàng chưa có người phụ trách. Bạn có thể tiếp tục quy trình kích hoạt thẻ.",
      coTheTiepTuc: true,
      thanhVien,
    };
  }

  const nguoiPhuTrach = {
    id: member.nhan_vien_phu_trach_id,
    ho_ten: member.nguoi_phu_trach_ho_ten,
    so_dien_thoai: member.nguoi_phu_trach_so_dien_thoai,
  };

  if (member.nhan_vien_phu_trach_id === staff.id) {
    return {
      code: "NGUOI_PHU_TRACH_HIEN_TAI",
      message:
        "Đây là khách hàng do bạn phụ trách. Bạn có thể tiếp tục kích hoạt thêm thẻ.",
      coTheTiepTuc: true,
      thanhVien: {
        ...thanhVien,
        nguoi_phu_trach: nguoiPhuTrach,
      },
    };
  }

  return {
    code: "DA_CO_NGUOI_PHU_TRACH_KHAC",
    message:
      "Khách hàng đã có người phụ trách khác. Bạn không thể kích hoạt thẻ cho khách hàng này.",
    coTheTiepTuc: false,
    thanhVien: {
      ...thanhVien,
      nguoi_phu_trach: nguoiPhuTrach,
    },
  };
}

export async function getActiveCardTemplates(): Promise<ActiveCardTemplate[]> {
  const staff = await getCurrentStaff();

  if (!staff) {
    throw new ActivateMemberCardError(
      "Bạn không có quyền thực hiện thao tác này.",
      401,
      "UNAUTHORIZED",
    );
  }

  const result = await db.query(
    `
      SELECT
        id,
        ma_the,
        ten_the,
        mo_ta,
        anh_the,
        anh_bia,
        slug,
        gia_niem_yet,
        gia_ban,
        thu_tu_hien_thi,
        noi_dung_chi_tiet
      FROM public.mau_the_thanh_vien
      WHERE trang_thai = TRUE
      ORDER BY
        thu_tu_hien_thi ASC NULLS LAST,
        ngay_tao DESC
    `,
  );

  return result.rows as ActiveCardTemplate[];
}

export async function activateMemberCard(
  input: ActivateMemberCardInput,
): Promise<ActivateMemberCardResult> {
  const staff = await getCurrentStaff();

  if (!staff) {
    throw new ActivateMemberCardError(
      "Phiên đăng nhập không hợp lệ hoặc bạn không có quyền thực hiện thao tác này.",
      401,
      "UNAUTHORIZED",
    );
  }

  const phone = String(input.soDienThoai ?? "").trim();
  const templateId = String(input.mauTheId ?? "").trim();
  const ghiChu = String(input.ghiChu ?? "").trim() || null;
  const file = input.anhMinhChung;

  if (!isValidVietnamesePhone(phone)) {
    throw new ActivateMemberCardError(
      "Số điện thoại không hợp lệ.",
      400,
      "INVALID_PHONE",
    );
  }

  if (!isValidUUID(templateId)) {
    throw new ActivateMemberCardError(
      "Mẫu thẻ không hợp lệ.",
      400,
      "INVALID_TEMPLATE_ID",
    );
  }

  if (!(file instanceof File) || file.size === 0) {
    throw new ActivateMemberCardError(
      "Vui lòng tải ảnh minh chứng kích hoạt thẻ.",
      400,
      "IMAGE_REQUIRED",
    );
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new ActivateMemberCardError(
      "Ảnh minh chứng không được vượt quá 5 MB.",
      400,
      "IMAGE_TOO_LARGE",
    );
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new ActivateMemberCardError(
      "Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP.",
      400,
      "INVALID_IMAGE_TYPE",
    );
  }

  const imageBuffer = Buffer.from(await file.arrayBuffer());
  const imageInfo = validateImageHeader(imageBuffer);

  if (!imageInfo || imageInfo.contentType !== file.type) {
    throw new ActivateMemberCardError(
      "Nội dung ảnh không hợp lệ hoặc không khớp định dạng file.",
      400,
      "INVALID_IMAGE_CONTENT",
    );
  }

  const cardId = randomUUID();
  const storagePath = `the-thanh-vien/${cardId}.${imageInfo.extension}`;

  let uploadedPath: string | null = null;
  let transactionStarted = false;

  const client = await db.connect();

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const memberResult = await client.query(
      `
        SELECT
          tv.id AS thanh_vien_id,
          tv.tai_khoan_id,
          tv.trang_thai AS thanh_vien_trang_thai,
          tv.nhan_vien_phu_trach_id,
          tk.ho_ten,
          tk.so_dien_thoai,
          tk.vai_tro,
          tk.trang_thai AS tai_khoan_trang_thai,
          nv.ho_ten AS nguoi_phu_trach_ho_ten
        FROM public.tai_khoan tk
        INNER JOIN public.thanh_vien tv
          ON tv.tai_khoan_id = tk.id
        LEFT JOIN public.tai_khoan nv
          ON nv.id = tv.nhan_vien_phu_trach_id
        WHERE tk.so_dien_thoai = $1
        FOR UPDATE OF tk, tv
      `,
      [phone],
    );

    if (memberResult.rows.length === 0) {
      throw new ActivateMemberCardError(
        "Số điện thoại chưa đăng ký tài khoản thành viên.",
        404,
        "MEMBER_NOT_FOUND",
      );
    }

    const member = memberResult.rows[0];

    if (member.vai_tro !== "member") {
      throw new ActivateMemberCardError(
        "Số điện thoại không thuộc tài khoản thành viên.",
        400,
        "NOT_MEMBER_ACCOUNT",
      );
    }

    if (!member.tai_khoan_trang_thai) {
      throw new ActivateMemberCardError(
        "Tài khoản thành viên hiện không hoạt động.",
        400,
        "ACCOUNT_INACTIVE",
      );
    }

    if (!member.thanh_vien_trang_thai) {
      throw new ActivateMemberCardError(
        "Hồ sơ thành viên hiện không hoạt động.",
        400,
        "MEMBER_INACTIVE",
      );
    }

    const currentOwnerId: string | null = member.nhan_vien_phu_trach_id;

    if (currentOwnerId && currentOwnerId !== staff.id) {
      throw new ActivateMemberCardError(
        `Khách hàng đang thuộc nhân viên ${member.nguoi_phu_trach_ho_ten ?? "khác"}. Bạn không được phép kích hoạt thẻ cho khách hàng này.`,
        409,
        "MEMBER_ASSIGNED_TO_OTHER_STAFF",
      );
    }

    const templateResult = await client.query(
      `
        SELECT id, ten_the, ma_the
        FROM public.mau_the_thanh_vien
        WHERE id = $1
          AND trang_thai = TRUE
        FOR SHARE
      `,
      [templateId],
    );

    if (templateResult.rows.length === 0) {
      throw new ActivateMemberCardError(
        "Mẫu thẻ không tồn tại hoặc đã ngừng hoạt động.",
        404,
        "TEMPLATE_NOT_FOUND",
      );
    }

    const template = templateResult.rows[0];

    const { error: uploadError } = await supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, imageBuffer, {
        contentType: imageInfo.contentType,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("[ACTIVATION_IMAGE_UPLOAD_ERROR]", uploadError);

      throw new ActivateMemberCardError(
        "Không thể tải ảnh minh chứng lên hệ thống. Vui lòng thử lại.",
        500,
        "IMAGE_UPLOAD_FAILED",
      );
    }

    uploadedPath = storagePath;

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    const imageUrl = publicUrlData.publicUrl;

    if (
      !imageUrl ||
      !imageUrl.startsWith(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/`,
      )
    ) {
      throw new ActivateMemberCardError(
        "Không thể lấy đường dẫn ảnh minh chứng hợp lệ.",
        500,
        "IMAGE_URL_FAILED",
      );
    }

    const cardResult = await client.query(
      `
        INSERT INTO public.the_thanh_vien (
          id,
          thanh_vien_id,
          mau_the_id,
          ten_mau_the_luu,
          nguoi_kich_hoat_id,
          ngay_kich_hoat,
          trang_thai,
          anh_minh_chung_kich_hoat,
          ghi_chu
        )
        VALUES ($1, $2, $3, $4, $5, NOW(), 'da_kich_hoat', $6, $7)
        RETURNING id, ngay_kich_hoat
      `,
      [
        cardId,
        member.thanh_vien_id,
        template.id,
        template.ten_the,
        staff.id,
        imageUrl,
        ghiChu,
      ],
    );

    const entitlementResult = await client.query(
      `
        INSERT INTO public.quyen_loi_the_thanh_vien (
          the_thanh_vien_id,
          san_pham_id,
          ten_san_pham_luu,
          ma_san_pham_luu,
          anh_san_pham_luu,
          so_luong,
          trang_thai
        )
        SELECT
          $1,
          sp.id,
          sp.ten_san_pham,
          sp.ma_san_pham,
          sp.anh_san_pham,
          spmt.so_luong,
          TRUE
        FROM public.san_pham_trong_mau_the spmt
        INNER JOIN public.san_pham sp
          ON sp.id = spmt.san_pham_id
        WHERE spmt.mau_the_id = $2
          AND spmt.trang_thai = TRUE
          AND sp.trang_thai = TRUE
        RETURNING id
      `,
      [cardId, template.id],
    );

    const soLuongQuyenLoi = entitlementResult.rowCount ?? 0;

    if (soLuongQuyenLoi === 0) {
      throw new ActivateMemberCardError(
        "Mẫu thẻ chưa có sản phẩm quyền lợi đang hoạt động. Không thể hoàn tất kích hoạt thẻ.",
        400,
        "TEMPLATE_HAS_NO_ENTITLEMENTS",
      );
    }

    let nhanVienPhuTrachMoi = false;

    if (!currentOwnerId) {
      const assignResult = await client.query(
        `
          UPDATE public.thanh_vien
          SET
            nhan_vien_phu_trach_id = $1,
            ngay_cap_nhat = NOW()
          WHERE id = $2
            AND nhan_vien_phu_trach_id IS NULL
          RETURNING id
        `,
        [staff.id, member.thanh_vien_id],
      );

      if (assignResult.rowCount !== 1) {
        throw new ActivateMemberCardError(
          "Không thể phân công nhân viên phụ trách. Vui lòng kiểm tra lại khách hàng.",
          409,
          "MEMBER_ASSIGNMENT_FAILED",
        );
      }

      nhanVienPhuTrachMoi = true;
    }

    const logData = {
      thanh_vien_id: member.thanh_vien_id,
      tai_khoan_id: member.tai_khoan_id,
      the_thanh_vien_id: cardId,
      mau_the_id: template.id,
      ten_the: template.ten_the,
      nguoi_kich_hoat_id: staff.id,
      nhan_vien_phu_trach_id: currentOwnerId ?? staff.id,
      nhan_vien_phu_trach_moi: nhanVienPhuTrachMoi,
      anh_minh_chung_kich_hoat: imageUrl,
      so_luong_quyen_loi: soLuongQuyenLoi,
    };

    await client.query(
      `
        INSERT INTO public.nhat_ky_he_thong (
          nguoi_thuc_hien_id,
          hanh_dong,
          loai_doi_tuong,
          doi_tuong_id,
          du_lieu_cu,
          du_lieu_moi
        )
        VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb)
      `,
      [
        staff.id,
        "kich_hoat_the",
        "the_thanh_vien",
        cardId,
        currentOwnerId
          ? JSON.stringify({
              nhan_vien_phu_trach_id: currentOwnerId,
            })
          : null,
        JSON.stringify(logData),
      ],
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return {
      thanhVienId: member.thanh_vien_id,
      theThanhVienId: cardResult.rows[0].id,
      mauTheId: template.id,
      tenThe: template.ten_the,
      anhMinhChung: imageUrl,
      nhanVienPhuTrachMoi,
      ngayKichHoat: cardResult.rows[0].ngay_kich_hoat,
      soLuongQuyenLoi,
    };
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("[ACTIVATION_ROLLBACK_ERROR]", rollbackError);
      }
    }

    if (uploadedPath) {
      await removeUploadedImage(uploadedPath);
    }

    throw error;
  } finally {
    client.release();
  }
}

export async function initializeCardEntitlements(
  theThanhVienId: string,
): Promise<InitializeCardEntitlementsResult> {
  const staff = await getCurrentStaff();

  if (!staff) {
    throw new ActivateMemberCardError(
      "Bạn không có quyền thực hiện thao tác này.",
      401,
      "UNAUTHORIZED",
    );
  }

  const cardId = String(theThanhVienId ?? "").trim();

  if (!isValidUUID(cardId)) {
    throw new ActivateMemberCardError(
      "Mã thẻ thành viên không hợp lệ.",
      400,
      "INVALID_CARD_ID",
    );
  }

  const client = await db.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const cardResult = await client.query(
      `
        SELECT
          ttv.id,
          ttv.mau_the_id,
          ttv.trang_thai
        FROM public.the_thanh_vien ttv
        INNER JOIN public.thanh_vien tv
          ON tv.id = ttv.thanh_vien_id
        WHERE ttv.id = $1
          AND tv.nhan_vien_phu_trach_id = $2
        FOR UPDATE OF ttv
      `,
      [cardId, staff.id],
    );

    if (cardResult.rows.length === 0) {
      throw new ActivateMemberCardError(
        "Không tìm thấy thẻ hoặc bạn không có quyền xử lý thẻ này.",
        404,
        "CARD_NOT_FOUND",
      );
    }

    const card = cardResult.rows[0];

    if (card.trang_thai !== "da_kich_hoat") {
      throw new ActivateMemberCardError(
        "Chỉ có thể khởi tạo quyền lợi cho thẻ đã kích hoạt.",
        400,
        "CARD_NOT_ACTIVE",
      );
    }

    const existingResult = await client.query(
      `
        SELECT COUNT(*)::int AS tong
        FROM public.quyen_loi_the_thanh_vien
        WHERE the_thanh_vien_id = $1
      `,
      [cardId],
    );

    const existingCount = Number(existingResult.rows[0]?.tong ?? 0);

    if (existingCount > 0) {
      await client.query("COMMIT");
      transactionStarted = false;

      return {
        theThanhVienId: cardId,
        soLuongQuyenLoi: existingCount,
        daKhoiTaoTruocDo: true,
      };
    }

    const entitlementResult = await client.query(
      `
        INSERT INTO public.quyen_loi_the_thanh_vien (
          the_thanh_vien_id,
          san_pham_id,
          ten_san_pham_luu,
          ma_san_pham_luu,
          anh_san_pham_luu,
          so_luong,
          trang_thai
        )
        SELECT
          $1,
          sp.id,
          sp.ten_san_pham,
          sp.ma_san_pham,
          sp.anh_san_pham,
          spmt.so_luong,
          TRUE
        FROM public.san_pham_trong_mau_the spmt
        INNER JOIN public.san_pham sp
          ON sp.id = spmt.san_pham_id
        WHERE spmt.mau_the_id = $2
          AND spmt.trang_thai = TRUE
          AND sp.trang_thai = TRUE
        RETURNING id
      `,
      [cardId, card.mau_the_id],
    );

    if (entitlementResult.rowCount === 0) {
      throw new ActivateMemberCardError(
        "Mẫu thẻ chưa có sản phẩm quyền lợi đang hoạt động.",
        400,
        "TEMPLATE_HAS_NO_ENTITLEMENTS",
      );
    }

    await client.query(
      `
        INSERT INTO public.nhat_ky_he_thong (
          nguoi_thuc_hien_id,
          hanh_dong,
          loai_doi_tuong,
          doi_tuong_id,
          du_lieu_moi
        )
        VALUES ($1, $2, $3, $4, $5::jsonb)
      `,
      [
        staff.id,
        "khoi_tao_quyen_loi_the",
        "the_thanh_vien",
        cardId,
        JSON.stringify({
          the_thanh_vien_id: cardId,
          so_luong_quyen_loi: entitlementResult.rowCount,
        }),
      ],
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return {
      theThanhVienId: cardId,
      soLuongQuyenLoi: entitlementResult.rowCount ?? 0,
      daKhoiTaoTruocDo: false,
    };
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("[ENTITLEMENT_ROLLBACK_ERROR]", rollbackError);
      }
    }

    throw error;
  } finally {
    client.release();
  }
}
