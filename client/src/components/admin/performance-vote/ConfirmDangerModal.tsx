import type { ReactNode } from "react";

interface ConfirmDangerModalProps {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  isPending: boolean;
  /** ไม่ส่งมาเมื่อทำรายการไม่ได้ จะเหลือแค่ปุ่มปิด */
  onConfirm?: () => void;
  onClose: () => void;
}

const ConfirmDangerModal = ({
  title,
  children,
  confirmLabel,
  isPending,
  onConfirm,
  onClose,
}: ConfirmDangerModalProps) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="confirm-danger-title"
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
  >
    <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
      <h2
        id="confirm-danger-title"
        className="text-base font-bold text-[#1f2433]"
      >
        {title}
      </h2>
      <p className="mt-2 text-sm text-[#475375]">{children}</p>
      <div className="mt-5 flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="h-11 cursor-pointer rounded-xl border border-[#d6dce8] px-4 text-sm font-bold text-[#475375] hover:bg-[#f4f6fb] disabled:opacity-60"
        >
          {onConfirm ? "ยกเลิก" : "ปิด"}
        </button>
        {onConfirm && (
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="h-11 cursor-pointer rounded-xl bg-red-600 px-4 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {confirmLabel}
          </button>
        )}
      </div>
    </div>
  </div>
);

export default ConfirmDangerModal;
