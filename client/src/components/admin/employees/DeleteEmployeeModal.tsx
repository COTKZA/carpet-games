import { getApiErrorMessage } from "@/lib/api";
import { useDeleteAdminEmployee } from "@/services/admin/employees.service";
import type { EmployeeRecord } from "@/types/admin";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

interface DeleteEmployeeModalProps {
  employee: EmployeeRecord;
  onClose: () => void;
  onDeleted?: (deletedId: number) => void;
}

const DeleteEmployeeModal = ({
  employee,
  onClose,
  onDeleted,
}: DeleteEmployeeModalProps) => {
  const deleteEmployeeMutation = useDeleteAdminEmployee();
  const [apiError, setApiError] = useState<string | null>(null);

  const isDeleting = deleteEmployeeMutation.isPending;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting, onClose]);

  const handleConfirm = () => {
    setApiError(null);
    deleteEmployeeMutation.mutate(employee.id, {
      onSuccess: () => {
        onDeleted?.(employee.id);
        onClose();
      },
      onError: (error) => {
        setApiError(getApiErrorMessage(error, "ไม่สามารถลบพนักงานได้"));
      },
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-employee-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e2e6f0] bg-[#fef2f2] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
              <AlertTriangle aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2
              id="delete-employee-modal-title"
              className="text-base font-bold text-[#1f2433]"
            >
              ยืนยันการลบพนักงาน
            </h2>
          </div>

          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            aria-label="ปิดหน้าต่างยืนยันการลบพนักงาน"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-red-100 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          <p className="text-sm leading-relaxed text-[#475375]">
            คุณต้องการลบข้อมูลพนักงานคนนี้ออกจากระบบใช่หรือไม่?
            การลบไม่สามารถย้อนกลับได้
            และประวัติการเล่นเกมรวมถึงการจับรางวัลของพนักงานคนนี้จะถูกลบไปด้วย
          </p>

          {/* Employee Summary Card */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-xs">
            <dt className="font-semibold text-[#667085]">รหัสพนักงาน</dt>
            <dd className="text-right font-bold text-[#1f2433]">
              {employee.employeeId}
            </dd>

            <dt className="font-semibold text-[#667085]">ชื่อ - นามสกุล</dt>
            <dd className="text-right font-bold text-[#1f2433]">
              {employee.fullName}
            </dd>

            <dt className="font-semibold text-[#667085]">แผนก</dt>
            <dd className="text-right font-semibold text-[#1f2433]">
              {employee.department}
            </dd>

            <dt className="font-semibold text-[#667085]">สิทธิ์</dt>
            <dd className="text-right font-semibold text-[#1f2433]">
              {employee.role === "admin" ? "ผู้ดูแลระบบ" : "พนักงาน"}
            </dd>

            <dt className="font-semibold text-[#667085]">ประวัติการเล่น</dt>
            <dd className="text-right font-semibold text-[#1f2433] tabular-nums">
              {employee.gamesPlayed.toLocaleString()} เกม
            </dd>
          </dl>

          {/* API Error Banner */}
          {apiError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-[#fef2f2] px-3.5 py-2.5 text-xs font-semibold text-red-700"
            >
              {apiError}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#e8ebf4] pt-4">
            <button
              type="button"
              disabled={isDeleting}
              onClick={onClose}
              className="h-10 cursor-pointer rounded-lg border border-[#d3d9e8] bg-white px-4 text-xs font-bold text-[#475375] transition hover:bg-[#f4f6fb] disabled:cursor-not-allowed disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              disabled={isDeleting}
              aria-busy={isDeleting}
              onClick={handleConfirm}
              className="inline-flex h-10 min-w-33 cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-700/80 bg-red-600 px-4 text-sm font-semibold whitespace-nowrap text-white shadow-[0_1px_2px_rgba(127,29,29,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] transition-[background-color,box-shadow,transform,opacity] duration-150 ease-out select-none enabled:hover:bg-red-700 enabled:hover:shadow-[0_4px_12px_rgba(185,28,28,0.28),inset_0_1px_0_rgba(255,255,255,0.16)] enabled:active:scale-[0.98] enabled:active:bg-red-800 enabled:active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transition-none motion-reduce:enabled:active:scale-100"
            >
              {isDeleting ? (
                <Loader2
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 animate-spin"
                />
              ) : (
                <Trash2 aria-hidden="true" className="h-4 w-4 shrink-0" />
              )}
              <span>{isDeleting ? "กำลังลบ..." : "ลบพนักงาน"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteEmployeeModal;
