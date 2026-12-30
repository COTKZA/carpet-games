import type { LuckyWinner } from "@/types/admin";
import { Ban, Loader2 } from "lucide-react";
import { useEffect } from "react";

interface CancelWinnerModalProps {
  winner: LuckyWinner;
  isSaving: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

const CancelWinnerModal = ({
  winner,
  isSaving,
  onConfirm,
  onClose,
}: CancelWinnerModalProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isSaving, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-winner-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        <h2
          id="cancel-winner-title"
          className="text-base font-bold text-[#1f2433]"
        >
          ยกเลิกรางวัลของคนนี้?
        </h2>

        <div className="mt-3 rounded-xl border border-[#e2e6f0] bg-[#f4f6fb] px-4 py-3">
          <p className="text-sm font-bold text-[#1f2433]">{winner.fullName}</p>
          <p className="mt-0.5 text-xs text-[#525a6e]">
            รหัส {winner.employeeId} · {winner.prizeName}
          </p>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#475375]">
          รางวัลจะกลับเข้าสต็อก 1 ชิ้น และคนนี้จะถูกสุ่มได้อีกครั้ง
          ผลที่ยกเลิกแล้วกู้คืนไม่ได้
        </p>

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            disabled={isSaving}
            onClick={onClose}
            className="h-10 cursor-pointer rounded-lg border border-[#cbd2e1] bg-white px-4 text-xs font-bold text-[#475375] transition hover:bg-[#f0f3fa] focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            ไม่ยกเลิก
          </button>
          <button
            type="button"
            disabled={isSaving}
            aria-busy={isSaving}
            onClick={onConfirm}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-red-600 px-4 text-xs font-bold text-white transition hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2
                aria-hidden="true"
                className="h-3.5 w-3.5 animate-spin"
              />
            ) : (
              <Ban aria-hidden="true" className="h-3.5 w-3.5" />
            )}
            <span>{isSaving ? "กำลังยกเลิก..." : "ยืนยันยกเลิกรางวัล"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelWinnerModal;
