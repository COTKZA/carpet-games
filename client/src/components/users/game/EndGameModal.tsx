import { AlertTriangle, Flag, Loader2, X } from "lucide-react";
import { useEffect } from "react";

interface EndGameModalProps {
  questionNumber: number;
  totalQuestions: number;
  isEnding: boolean;
  isConnected: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

const EndGameModal = ({
  questionNumber,
  totalQuestions,
  isEnding,
  isConnected,
  onConfirm,
  onClose,
}: EndGameModalProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isEnding) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isEnding, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="end-game-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="max-h-full w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e2e6f0] bg-[#fef2f2] px-5 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
              <AlertTriangle aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2
              id="end-game-modal-title"
              className="text-base font-bold text-[#1f2433]"
            >
              ยืนยันการจบเกม
            </h2>
          </div>

          <button
            type="button"
            disabled={isEnding}
            onClick={onClose}
            aria-label="ปิดหน้าต่างยืนยันการจบเกม"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-red-100 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-[#475375]">
            คุณต้องการจบเกมตอนนี้ใช่หรือไม่? เกมจะจบทันทีสำหรับผู้เล่นทุกคน
            และสรุปอันดับจากคะแนนที่ได้ถึงตอนนี้ โดยกลับมาเล่นต่อไม่ได้
          </p>

          <div className="rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-center text-sm font-bold text-[#1f2433]">
            กำลังเล่นข้อ {questionNumber} จากทั้งหมด {totalQuestions} ข้อ
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#e8ebf4] pt-4">
            <button
              type="button"
              disabled={isEnding}
              onClick={onClose}
              className="h-11 flex-1 cursor-pointer rounded-lg border border-[#d3d9e8] bg-white px-4 text-sm font-bold text-[#475375] transition hover:bg-[#f4f6fb] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              disabled={isEnding || !isConnected}
              aria-busy={isEnding}
              onClick={onConfirm}
              className="inline-flex h-11 min-w-33 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-700/80 bg-red-600 px-4 text-sm font-semibold whitespace-nowrap text-white shadow-[0_1px_2px_rgba(127,29,29,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] transition-[background-color,box-shadow,transform,opacity] duration-150 ease-out select-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none enabled:hover:bg-red-700 enabled:hover:shadow-[0_4px_12px_rgba(185,28,28,0.28),inset_0_1px_0_rgba(255,255,255,0.16)] enabled:active:scale-[0.98] enabled:active:bg-red-800 enabled:active:shadow-none disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transition-none motion-reduce:enabled:active:scale-100 sm:flex-none"
            >
              {isEnding ? (
                <Loader2
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 animate-spin"
                />
              ) : (
                <Flag aria-hidden="true" className="h-4 w-4 shrink-0" />
              )}
              <span>{isEnding ? "กำลังจบเกม..." : "จบเกม"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EndGameModal;
