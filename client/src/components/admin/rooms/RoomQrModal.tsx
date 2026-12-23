import { useAdminRoomQr } from "@/services/admin/rooms.service";
import type { AdminRoom } from "@/types/admin";
import { copyText } from "@/utils/clipboard";
import { downloadRoomQr } from "@/utils/qrDownload";
import { toastError, toastSuccess } from "@/utils/toast";
import { AlertTriangle, Copy, Download, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

interface RoomQrModalProps {
  room: AdminRoom;
  onClose: () => void;
}

interface BaseUrlFormValues {
  baseUrl: string;
}

const LOCAL_ONLY_URL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])([:/]|$)/i;

function validateBaseUrl(value: string): true | string {
  try {
    const { protocol } = new URL(value.trim());
    return (
      protocol === "http:" ||
      protocol === "https:" ||
      "URL ต้องขึ้นต้นด้วย http:// หรือ https://"
    );
  } catch {
    return "รูปแบบ URL ไม่ถูกต้อง (เช่น http://192.168.1.50:5173)";
  }
}

const RoomQrModal = ({ room, onClose }: RoomQrModalProps) => {
  const [baseUrl, setBaseUrl] = useState(window.location.origin);
  const [isDownloading, setIsDownloading] = useState(false);
  const { data: qr, isError, refetch } = useAdminRoomQr(room.id, baseUrl);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BaseUrlFormValues>({ defaultValues: { baseUrl } });

  const handleCopyLink = async () => {
    if (!qr) return;
    if (await copyText(qr.joinUrl)) {
      toastSuccess(`คัดลอกลิงก์ห้อง ${qr.code} แล้ว`);
    } else {
      toastError("คัดลอกลิงก์ไม่สำเร็จ กรุณาเลือกข้อความลิงก์แล้วคัดลอกเอง");
    }
  };

  const handleDownload = async () => {
    if (!qr) return;
    setIsDownloading(true);
    try {
      await downloadRoomQr(qr);
    } catch {
      toastError(`ไม่สามารถดาวน์โหลด QR Code ห้อง ${qr.code} ได้`);
    }
    setIsDownloading(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-qr-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#e8ebf4] px-5 py-4">
          <div className="min-w-0">
            <h2
              id="room-qr-title"
              className="text-base font-bold text-[#1f2433]"
            >
              QR Code เข้าห้อง {room.code}
            </h2>
            <p className="mt-0.5 truncate text-xs font-medium text-[#525a6e]">
              {room.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#667085] hover:bg-[#f0f3fa]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="mx-auto flex aspect-square w-full max-w-72 items-center justify-center rounded-xl border border-[#e2e6f0] p-2">
            {qr ? (
              <img
                src={qr.qrDataUrl}
                alt={`QR Code เข้าห้อง ${qr.code}`}
                className="h-full w-full"
              />
            ) : isError ? (
              <div className="text-center text-sm font-semibold text-[#525a6e]">
                <p>สร้าง QR Code ไม่สำเร็จ</p>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="mt-2 cursor-pointer font-bold text-[#323b55] underline"
                >
                  ลองใหม่
                </button>
              </div>
            ) : (
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#323b55] border-t-transparent" />
            )}
          </div>

          <p className="rounded-xl bg-[#f4f6fb] px-3.5 py-2.5 text-center font-mono text-xs font-semibold break-all text-[#323b55] select-all">
            {qr?.joinUrl ?? "..."}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!qr}
              onClick={() => void handleCopyLink()}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#d3d9e8] bg-white text-sm font-bold text-[#323b55] transition hover:bg-[#f0f3fa] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Copy aria-hidden="true" className="h-4 w-4" />
              <span>คัดลอกลิงก์</span>
            </button>
            <button
              type="button"
              disabled={!qr || isDownloading}
              onClick={() => void handleDownload()}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#323b55] text-sm font-bold text-white transition hover:bg-[#272f45] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download aria-hidden="true" className="h-4 w-4" />
              <span>ดาวน์โหลด QR</span>
            </button>
          </div>

          <form
            noValidate
            onSubmit={(e) =>
              void handleSubmit((values) => setBaseUrl(values.baseUrl.trim()))(
                e,
              )
            }
            className="border-t border-[#e8ebf4] pt-4"
          >
            {LOCAL_ONLY_URL.test(baseUrl) && (
              <p className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                />
                <span>
                  ลิงก์นี้เป็น localhost มือถือจะสแกนเข้าไม่ได้ กรุณาเปลี่ยนเป็น IP วง LAN
                  หรือโดเมนจริงด้านล่าง
                </span>
              </p>
            )}
            <label
              htmlFor="room-qr-base-url"
              className="mb-1.5 block text-xs font-bold text-[#323b55]"
            >
              ที่อยู่เว็บไซต์ใน QR Code
            </label>
            <div className="flex gap-2">
              <input
                id="room-qr-base-url"
                type="url"
                aria-invalid={Boolean(errors.baseUrl)}
                {...register("baseUrl", { validate: validateBaseUrl })}
                className="h-10 min-w-0 flex-1 rounded-xl border border-[#d6dce8] px-3.5 text-sm font-medium text-[#1f2433] focus:border-[#323b55] focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 cursor-pointer rounded-xl border border-[#d3d9e8] bg-white px-4 text-sm font-bold text-[#323b55] hover:bg-[#f0f3fa]"
              >
                อัปเดต
              </button>
            </div>
            {errors.baseUrl && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.baseUrl.message}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default RoomQrModal;
