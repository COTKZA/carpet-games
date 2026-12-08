import { getApiErrorMessage } from "@/lib/api";
import {
  useAdminDepartments,
  useUpdateAdminEmployee,
} from "@/services/admin/employees.service";
import type { EmployeeRecord } from "@/types/admin";
import axios from "axios";
import { Pencil, Save, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

interface EditEmployeeModalProps {
  employee: EmployeeRecord;
  isCurrentUser: boolean;
  onClose: () => void;
}

interface EditEmployeeFormValues {
  employeeId: string;
  fullName: string;
  department: string;
  role: "user" | "admin";
}

const EditEmployeeModal = ({
  employee,
  isCurrentUser,
  onClose,
}: EditEmployeeModalProps) => {
  const updateEmployeeMutation = useUpdateAdminEmployee();
  const { data: departments = [] } = useAdminDepartments();

  const [employeeIdLength, setEmployeeIdLength] = useState(
    employee.employeeId.length,
  );
  const [apiError, setApiError] = useState<string | null>(null);

  const initialDepartment =
    employee.department && employee.department !== "ไม่ระบุแผนก"
      ? employee.department.trim()
      : "";

  const departmentOptions = useMemo(() => {
    const names = new Set<string>();
    if (initialDepartment) {
      names.add(initialDepartment);
    }
    for (const dept of departments) {
      const name = dept.name.trim();
      if (name && name !== "ไม่ระบุแผนก") {
        names.add(name);
      }
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b, "th"));
  }, [departments, initialDepartment]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<EditEmployeeFormValues>({
    defaultValues: {
      employeeId: employee.employeeId,
      fullName: employee.fullName,
      department: initialDepartment,
      role: employee.role,
    },
  });

  const isSaving = updateEmployeeMutation.isPending;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isSaving, onClose]);

  const onSubmit = (values: EditEmployeeFormValues) => {
    setApiError(null);

    const trimmedEmployeeId = values.employeeId.trim();
    const trimmedFullName = values.fullName.trim();
    const trimmedDepartment = values.department.trim();

    if (!trimmedEmployeeId) {
      setError("employeeId", { message: "กรุณากรอกรหัสพนักงาน" });
      return;
    }
    if (!trimmedFullName) {
      setError("fullName", { message: "กรุณากรอกชื่อ - นามสกุล" });
      return;
    }
    if (!trimmedDepartment) {
      setError("department", { message: "กรุณาเลือกแผนก" });
      return;
    }

    updateEmployeeMutation.mutate(
      {
        id: employee.id,
        payload: {
          employeeId: trimmedEmployeeId,
          fullName: trimmedFullName,
          department: trimmedDepartment,
          role: isCurrentUser ? employee.role : values.role,
        },
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (error) => {
          const message = getApiErrorMessage(
            error,
            "ไม่สามารถแก้ไขข้อมูลพนักงานได้",
          );
          setApiError(message);

          const isConflict =
            (axios.isAxiosError(error) && error.response?.status === 409) ||
            message.includes("รหัสพนักงาน") ||
            message.includes("ซ้ำ");
          if (isConflict) {
            setError("employeeId", { message });
          }
        },
      },
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-employee-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e2e6f0] bg-[#f4f6fb] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#323b55] text-white">
              <Pencil aria-hidden="true" className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="edit-employee-modal-title"
                className="text-base font-bold text-[#1f2433]"
              >
                แก้ไขข้อมูลพนักงาน
              </h2>
              <p className="truncate text-xs text-[#525a6e]">
                อัปเดตข้อมูลและสิทธิ์ของ {employee.fullName}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="ปิดหน้าต่างแก้ไขพนักงาน"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-[#e5e9f3] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6">
          {/* Employee ID */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="edit-employee-id"
                className="text-xs font-bold text-[#1f2433]"
              >
                รหัสพนักงาน <span className="text-red-600">*</span>
              </label>
              <span
                className={`text-[11px] font-semibold tabular-nums ${
                  employeeIdLength >= 10 ? "text-red-600" : "text-[#667085]"
                }`}
              >
                {employeeIdLength}/10
              </span>
            </div>
            <input
              id="edit-employee-id"
              type="text"
              maxLength={10}
              disabled={isSaving}
              placeholder="เช่น EMP001"
              {...register("employeeId", {
                required: "กรุณากรอกรหัสพนักงาน",
                maxLength: {
                  value: 10,
                  message: "รหัสพนักงานต้องไม่เกิน 10 ตัวอักษร",
                },
                onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
                  setEmployeeIdLength(event.target.value.length);
                  if (apiError) setApiError(null);
                },
              })}
              className={`h-11 w-full rounded-lg border-2 bg-white px-3.5 text-sm font-semibold text-[#1f2433] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#f4f6fb] disabled:text-[#667085] ${
                errors.employeeId
                  ? "border-red-500 focus:border-red-600"
                  : "border-[#cbd2e1] focus:border-[#323b55]"
              }`}
            />
            {errors.employeeId ? (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.employeeId.message}
              </p>
            ) : (
              <p className="mt-1 text-xs font-medium text-[#667085]">
                สูงสุด 10 ตัวอักษร และต้องไม่ซ้ำกับในระบบ
              </p>
            )}
          </div>

          {/* Full Name */}
          <div>
            <label
              htmlFor="edit-employee-fullname"
              className="mb-1.5 block text-xs font-bold text-[#1f2433]"
            >
              ชื่อ - นามสกุล <span className="text-red-600">*</span>
            </label>
            <input
              id="edit-employee-fullname"
              type="text"
              disabled={isSaving}
              placeholder="เช่น สมชาย ใจดี"
              {...register("fullName", {
                required: "กรุณากรอกชื่อ - นามสกุล",
                onChange: () => {
                  if (apiError) setApiError(null);
                },
              })}
              className={`h-11 w-full rounded-lg border-2 bg-white px-3.5 text-sm font-semibold text-[#1f2433] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#f4f6fb] disabled:text-[#667085] ${
                errors.fullName
                  ? "border-red-500 focus:border-red-600"
                  : "border-[#cbd2e1] focus:border-[#323b55]"
              }`}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* Department */}
          <div>
            <label
              htmlFor="edit-employee-department"
              className="mb-1.5 block text-xs font-bold text-[#1f2433]"
            >
              แผนก <span className="text-red-600">*</span>
            </label>
            <select
              id="edit-employee-department"
              disabled={isSaving}
              {...register("department", {
                required: "กรุณาเลือกแผนก",
                onChange: () => {
                  if (apiError) setApiError(null);
                },
              })}
              className={`h-11 w-full rounded-lg border-2 bg-white px-3.5 text-sm font-semibold text-[#1f2433] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#f4f6fb] disabled:text-[#667085] ${
                errors.department
                  ? "border-red-500 focus:border-red-600"
                  : "border-[#cbd2e1] focus:border-[#323b55]"
              }`}
            >
              <option value="" disabled>
                -- กรุณาเลือกแผนก --
              </option>
              {departmentOptions.map((deptName) => (
                <option key={deptName} value={deptName}>
                  {deptName}
                </option>
              ))}
            </select>
            {errors.department && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.department.message}
              </p>
            )}
          </div>

          {/* Role */}
          <div>
            <label
              htmlFor="edit-employee-role"
              className="mb-1.5 block text-xs font-bold text-[#1f2433]"
            >
              สิทธิ์ในระบบ <span className="text-red-600">*</span>
            </label>
            <select
              id="edit-employee-role"
              disabled={isSaving || isCurrentUser}
              {...register("role")}
              className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#f4f6fb] disabled:text-[#667085]"
            >
              <option value="user">พนักงาน (user)</option>
              <option value="admin">ผู้ดูแลระบบ (admin)</option>
            </select>
            {isCurrentUser && (
              <p className="mt-1 text-xs font-semibold text-amber-700">
                ไม่สามารถลดสิทธิ์บัญชีที่กำลังใช้งานอยู่ได้
              </p>
            )}
          </div>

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
              disabled={isSaving}
              onClick={onClose}
              className="h-10 cursor-pointer rounded-lg border border-[#d3d9e8] bg-white px-4 text-xs font-bold text-[#475375] transition hover:bg-[#f4f6fb] disabled:cursor-not-allowed disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-5 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save aria-hidden="true" className="h-4 w-4" />
              <span>{isSaving ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEmployeeModal;
