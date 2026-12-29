import ModalPortal from "@/components/users/ModalPortal";
import { X } from "lucide-react";
import { useEffect } from "react";

interface QuestionImageModalProps {
  imageUrl: string;
  alt: string;
  timeLeft: number;
  onClose: () => void;
}

const QuestionImageModal = ({
  imageUrl,
  alt,
  timeLeft,
  onClose,
}: QuestionImageModalProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // คืนโฟกัสให้ปุ่มเดิมเมื่อปิดรูป
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    return () => {
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  return (
    <ModalPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="รูปประกอบคำถาม"
        onClick={onClose}
        className="fixed inset-0 z-50 flex flex-col gap-3 bg-black/90 p-3 font-['Anuphan',system-ui,sans-serif] sm:p-4"
      >
        <div className="flex shrink-0 items-center justify-between">
          {/* เวลายังเดินต่อระหว่างดูรูป จึงต้องเห็นตลอด */}
          <span
            aria-label={`เวลาที่เหลือ ${timeLeft} วินาที`}
            className={`flex h-11 min-w-11 items-center justify-center rounded-full border-2 px-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold text-white tabular-nums ${
              timeLeft <= 5
                ? "border-rose-300 bg-[#e21b3c]"
                : "border-[#a89772] bg-[#323b55]"
            }`}
          >
            {timeLeft}
          </span>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="ปิดรูป"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <img
          src={imageUrl}
          alt={alt}
          className="min-h-0 w-full flex-1 object-contain"
        />
      </div>
    </ModalPortal>
  );
};

export default QuestionImageModal;
