import { AlertTriangle, Trash2, X } from "lucide-react";
import { useEffect } from "react";

interface ConfirmDeleteModalProps {
  title: string;
  description: string;
  itemName?: string;
  confirmLabel?: string;
  isLoading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const ConfirmDeleteModal = ({
  title,
  description,
  itemName,
  confirmLabel = "ยืนยันการลบ",
  isLoading = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isLoading) {
        onCancel();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isLoading, onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        <div className="flex items-center justify-between border-b border-[#e2e6f0] bg-[#fef2f2] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
              <AlertTriangle aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2
              id="confirm-delete-title"
              className="text-base font-bold text-[#1f2433]"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            aria-label="ปิดหน้าต่างยืนยันการลบ"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-red-100 hover:text-red-700 disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-6">
          <p className="text-sm leading-relaxed text-[#475375]">{description}</p>

          {itemName && (
            <div className="rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm font-bold text-[#1f2433]">
              “{itemName}”
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-[#e8ebf4] pt-4">
            <button
              type="button"
              disabled={isLoading}
              onClick={onCancel}
              className="h-10 cursor-pointer rounded-lg border border-[#d3d9e8] bg-white px-4 text-xs font-bold text-[#475375] transition hover:bg-[#f4f6fb] disabled:opacity-50 sm:text-sm"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={onConfirm}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-red-600 px-5 text-xs font-bold text-white shadow-[0_3px_0_#991b1b] transition hover:bg-red-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              <span>{isLoading ? "กำลังลบ..." : confirmLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
