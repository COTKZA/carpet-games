import { useRegenerateTableToken } from "@/services/admin/seating.service";
import { RefreshCw } from "lucide-react";
import { useEffect } from "react";

interface RegenerateQrTokenModalProps {
  tableId: number;
  tableCode: string;
  onClose: () => void;
}

export const RegenerateQrTokenModal = ({
  tableId,
  tableCode,
  onClose,
}: RegenerateQrTokenModalProps) => {
  const regenerateTokenMutation = useRegenerateTableToken();
  const isPending = regenerateTokenMutation.isPending;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="regenerate-qr-token-title"
      aria-describedby="regenerate-qr-token-description"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
        <h2
          id="regenerate-qr-token-title"
          className="text-base font-bold text-[#1f2433]"
        >
          สร้าง QR Token ใหม่ให้โต๊ะ {tableCode}?
        </h2>
        <p
          id="regenerate-qr-token-description"
          className="mt-2 text-sm leading-relaxed text-[#475375]"
        >
          QR Code เดิมของโต๊ะนี้จะใช้เช็คอินไม่ได้ทันที ถ้าพิมพ์ติดโต๊ะไว้แล้วต้องพิมพ์ใหม่
          ส่วนรายชื่อที่นั่งและการเช็คอินที่ทำไปแล้วยังอยู่ครบ
        </p>

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            disabled={isPending}
            onClick={onClose}
            className="h-10 cursor-pointer rounded-lg border border-[#d6dce8] bg-white px-4 text-sm font-bold text-[#475375] hover:bg-[#f0f3fa] disabled:opacity-50"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              regenerateTokenMutation.mutate(tableId, { onSuccess: onClose })
            }
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-amber-700 px-4 text-sm font-bold text-white hover:bg-amber-800 disabled:opacity-50"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${isPending ? "animate-spin" : ""}`}
            />
            <span>{isPending ? "กำลังสร้าง..." : "ยืนยันสร้างใหม่"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
