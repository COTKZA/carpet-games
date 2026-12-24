import { useCreateTable } from "@/services/admin/seating.service";
import { Plus, X } from "lucide-react";
import { useForm } from "react-hook-form";

interface CreateTableModalProps {
  onClose: () => void;
}

interface CreateTableFormValues {
  code: string;
  zone: string;
  rowNumber: number;
  capacity: number;
}

export const CreateTableModal = ({ onClose }: CreateTableModalProps) => {
  const createTableMutation = useCreateTable();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTableFormValues>({
    defaultValues: {
      code: "",
      zone: "EXTRA",
      rowNumber: 1,
      capacity: 6,
    },
  });

  const onSubmit = (values: CreateTableFormValues) => {
    createTableMutation.mutate(
      {
        code: values.code.trim().toUpperCase(),
        zone: values.zone.trim().toUpperCase(),
        rowNumber: Number(values.rowNumber),
        capacity: Number(values.capacity),
      },
      {
        onSuccess: () => onClose(),
      },
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-table-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#e8ebf4] px-5 py-4">
          <h2
            id="create-table-title"
            className="text-base font-bold text-[#1f2433]"
          >
            เพิ่มโต๊ะใหม่ในผังงาน
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#667085] hover:bg-[#f0f3fa]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(onSubmit)(e)}
          className="space-y-4 p-5"
        >
          <div>
            <label
              htmlFor="table-code"
              className="mb-1.5 block text-xs font-bold text-[#323b55]"
            >
              ชื่อ/เลขโต๊ะ (เช่น 1, 2, VIP1, G1)
            </label>
            <input
              id="table-code"
              type="text"
              maxLength={20}
              placeholder="เช่น 1 หรือ VIP1"
              {...register("code", {
                required: "กรุณาระบุชื่อโต๊ะ",
                pattern: {
                  value: /^[A-Za-z0-9_-]+$/,
                  message: "ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข - และ _",
                },
              })}
              className="w-full rounded-xl border border-[#d6dce8] px-3.5 py-2.5 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none"
            />
            {errors.code && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.code.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="table-zone"
                className="mb-1.5 block text-xs font-bold text-[#323b55]"
              >
                แถว / โซน
              </label>
              <select
                id="table-zone"
                {...register("zone", { required: true })}
                className="w-full rounded-xl border border-[#d6dce8] bg-white px-3 py-2.5 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none"
              >
                <option value="EXTRA">โต๊ะเสริม (ด้านซ้ายแถว A)</option>
                <option value="VIP">VIP</option>
                <option value="A">แถว A</option>
                <option value="B">แถว B</option>
                <option value="C">แถว C</option>
                <option value="D">แถว D</option>
                <option value="E">แถว E</option>
                <option value="F">แถว F</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="table-row"
                className="mb-1.5 block text-xs font-bold text-[#323b55]"
              >
                ลำดับในแถว
              </label>
              <input
                id="table-row"
                type="number"
                min={1}
                max={999}
                {...register("rowNumber", {
                  required: "กรุณาระบุลำดับ",
                  valueAsNumber: true,
                  min: { value: 1, message: "ต้องอย่างน้อย 1" },
                })}
                className="w-full rounded-xl border border-[#d6dce8] px-3.5 py-2.5 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="table-capacity"
              className="mb-1.5 block text-xs font-bold text-[#323b55]"
            >
              จำนวนเก้าอี้ต่อโต๊ะ
            </label>
            <input
              id="table-capacity"
              type="number"
              min={1}
              max={20}
              {...register("capacity", {
                required: "กรุณาระบุจำนวนเก้าอี้",
                valueAsNumber: true,
                min: { value: 1, message: "อย่างน้อย 1 ตัว" },
                max: { value: 20, message: "ไม่เกิน 20 ตัว" },
              })}
              className="w-full rounded-xl border border-[#d6dce8] px-3.5 py-2.5 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none"
            />
            {errors.capacity && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.capacity.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-[#d6dce8] px-4 py-2 text-sm font-bold text-[#475375] hover:bg-[#f4f6fb]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={createTableMutation.isPending}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#323b55] px-4 py-2 text-sm font-bold text-white hover:bg-[#272f45] disabled:opacity-60"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              <span>
                {createTableMutation.isPending ? "กำลังสร้าง..." : "สร้างโต๊ะ"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
