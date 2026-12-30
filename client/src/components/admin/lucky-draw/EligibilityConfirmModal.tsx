import { RotateCcw, UserX } from "lucide-react";
import { useEffect, type ReactNode } from "react";

interface EligibilityConfirmModalProps {
  /** ตัดสิทธิ์ใช้ปุ่มแดง คืนสิทธิ์ใช้ปุ่มปกติ */
  action: "disqualify" | "restore";
  title: string;
  children: ReactNode;
  onConfirm: () => void;
  onClose: () => void;
}

const EligibilityConfirmModal = ({
  action,
  title,
  children,
  onConfirm,
  onClose,
}: EligibilityConfirmModalProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const isDisqualify = action === "disqualify";
  const Icon = isDisqualify ? UserX : RotateCcw;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="eligibility-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        <h2
          id="eligibility-confirm-title"
          className="text-base font-bold text-[#1f2433]"
        >
          {title}
        </h2>
        <div className="mt-2 text-sm leading-relaxed text-[#475375]">
          {children}
        </div>
        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="h-10 cursor-pointer rounded-lg border border-[#cbd2e1] bg-white px-4 text-xs font-bold text-[#475375] transition hover:bg-[#f0f3fa] focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:outline-none"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-4 text-xs font-bold text-white transition focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none ${
              isDisqualify
                ? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-600"
                : "bg-[#323b55] hover:bg-[#272f45] focus-visible:ring-[#323b55]"
            }`}
          >
            <Icon aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{isDisqualify ? "ยืนยันตัดสิทธิ์" : "ยืนยันคืนสิทธิ์"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EligibilityConfirmModal;
