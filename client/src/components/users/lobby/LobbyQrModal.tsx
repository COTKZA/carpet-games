import ModalPortal from "@/components/users/ModalPortal";
import { useUserRoomQr } from "@/services/users/rooms.service";
import { copyText } from "@/utils/clipboard";
import { isLocalOnlyUrl } from "@/utils/localUrl";
import { toastError, toastSuccess } from "@/utils/toast";
import { AlertTriangle, Copy, X } from "lucide-react";
import { useEffect } from "react";

interface LobbyQrModalProps {
  code: string;
  onClose: () => void;
}

const LobbyQrModal = ({ code, onClose }: LobbyQrModalProps) => {
  const {
    data: qr,
    isError,
    refetch,
  } = useUserRoomQr(code, window.location.origin);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleCopyLink = async () => {
    if (!qr) return;
    if (await copyText(qr.joinUrl)) {
      toastSuccess(`คัดลอกลิงก์ห้อง ${qr.code} แล้ว`);
    } else {
      toastError("คัดลอกลิงก์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    }
  };

  return (
    <ModalPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lobby-qr-title"
        onClick={onClose}
        className="fixed inset-0 flex items-center justify-center bg-black/65 p-4"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="max-h-full w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#e8ebf4] py-2.5 pr-3 pl-5">
            <h2 id="lobby-qr-title" className="text-lg font-bold">
              สแกนเพื่อเข้าห้อง {code}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง QR Code"
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#667085] transition hover:bg-[#f0f3fa] hover:text-[#1f2433] focus-visible:outline-2 focus-visible:outline-[#323b55]"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-4 p-5">
            <div className="flex aspect-square w-full max-w-80 items-center justify-center short:max-w-52">
              {qr ? (
                <img
                  src={qr.qrDataUrl}
                  alt={`QR Code เข้าห้อง ${qr.code}`}
                  className="h-full w-full"
                />
              ) : isError ? (
                <div className="text-center text-sm font-semibold text-[#525a6e]">
                  <p>โหลด QR Code ไม่สำเร็จ</p>
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="mt-1 min-h-11 cursor-pointer px-4 font-bold text-[#323b55] underline"
                  >
                    ลองใหม่
                  </button>
                </div>
              ) : (
                <div
                  role="status"
                  aria-label="กำลังโหลด QR Code"
                  className="h-10 w-10 animate-spin rounded-full border-4 border-[#323b55] border-t-transparent"
                />
              )}
            </div>

            {isLocalOnlyUrl(window.location.origin) && (
              <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-900">
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0"
                />
                <span>
                  ตอนนี้เปิดเว็บผ่าน localhost มือถือจะสแกนเข้าไม่ได้ กรุณาเปิดเว็บผ่าน IP
                  หรือโดเมนจริง
                </span>
              </p>
            )}

            <button
              type="button"
              disabled={!qr}
              onClick={() => void handleCopyLink()}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#323b55] text-sm font-bold text-white transition hover:bg-[#272f45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Copy aria-hidden="true" className="h-4 w-4" />
              <span>คัดลอกลิงก์ห้อง</span>
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
};

export default LobbyQrModal;
