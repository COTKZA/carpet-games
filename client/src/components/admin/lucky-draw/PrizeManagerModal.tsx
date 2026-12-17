import {
  useCreateLuckyPrize,
  useUpdateLuckyPrize,
} from "@/services/admin/lucky-draw.service";
import type { LuckyPrize } from "@/types/admin";
import { Gift, X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

interface PrizeManagerModalProps {
  prize?: LuckyPrize | null;
  onClose: () => void;
}

interface PrizeFormValues {
  name: string;
  description: string;
  quantity: number;
  sortOrder: number;
  isActive: boolean;
}

const PrizeManagerModal = ({ prize, onClose }: PrizeManagerModalProps) => {
  const isEditing = Boolean(prize);
  const createMutation = useCreateLuckyPrize();
  const updateMutation = useUpdateLuckyPrize();

  const minQuantity = prize ? Math.max(1, prize.awardedCount) : 1;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PrizeFormValues>({
    defaultValues: {
      name: prize?.name ?? "",
      description: prize?.description ?? "",
      quantity: prize?.quantity ?? 1,
      sortOrder: prize?.sortOrder ?? 0,
      isActive: prize?.isActive ?? true,
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const onSubmit = (values: PrizeFormValues) => {
    const trimmedName = values.name.trim();
    const parsedQuantity = Math.max(
      minQuantity,
      Number.isFinite(values.quantity) ? Math.floor(values.quantity) : 1,
    );
    const parsedSortOrder = Math.max(
      0,
      Number.isFinite(values.sortOrder) ? Math.floor(values.sortOrder) : 0,
    );

    if (!trimmedName) return;

    if (prize) {
      updateMutation.mutate(
        {
          id: prize.id,
          payload: {
            name: trimmedName,
            description: values.description.trim(),
            quantity: parsedQuantity,
            sortOrder: parsedSortOrder,
            isActive: values.isActive,
          },
        },
        {
          onSuccess: () => onClose(),
        },
      );
    } else {
      createMutation.mutate(
        {
          name: trimmedName,
          description: values.description.trim() || undefined,
          quantity: parsedQuantity,
          sortOrder: parsedSortOrder,
          isActive: values.isActive,
        },
        {
          onSuccess: () => onClose(),
        },
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "แก้ไขของรางวัล" : "เพิ่มของรางวัลใหม่"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#dfe3ee] bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e8ebf4] bg-[#262d42] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#a89772]/50 bg-[#323b55] text-[#d4c5a3]">
              <Gift aria-hidden="true" className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {isEditing ? "แก้ไขข้อมูลของรางวัล" : "เพิ่มของรางวัลใหม่"}
              </h2>
              <p className="text-xs text-white/70">
                บันทึกข้อมูลลงฐานข้อมูล MySQL สำหรับใช้สุ่มจับรางวัล
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => void handleSubmit(onSubmit)(e)}
          noValidate
          className="space-y-4 p-6"
        >
          <div>
            <label
              htmlFor="prize-name"
              className="mb-1.5 block text-xs font-bold text-[#1f2433]"
            >
              ชื่อของรางวัล <span className="text-rose-600">*</span>
            </label>
            <input
              id="prize-name"
              type="text"
              maxLength={255}
              placeholder="เช่น บัตรกำนัล 1,000 บาท, ทองคำ 1 สลึง, iPad"
              aria-invalid={Boolean(errors.name)}
              {...register("name", {
                required: "กรุณาระบุชื่อของรางวัล",
                validate: (value) =>
                  value.trim().length > 0 || "กรุณาระบุชื่อของรางวัล",
              })}
              className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm font-medium text-[#1f2433] placeholder:text-[#8a94a6] focus:outline-none ${
                errors.name
                  ? "border-rose-400 focus:border-rose-500"
                  : "border-[#d6dce8] focus:border-[#323b55]"
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs font-semibold text-rose-600">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prize-description"
              className="mb-1.5 block text-xs font-bold text-[#1f2433]"
            >
              รายละเอียดเพิ่มเติม (ไม่บังคับ)
            </label>
            <textarea
              id="prize-description"
              rows={2}
              maxLength={1000}
              placeholder="ระบุเงื่อนไขหรือรายละเอียดของรางวัล"
              {...register("description")}
              className="w-full rounded-lg border border-[#d6dce8] bg-white px-3.5 py-2 text-sm font-medium text-[#1f2433] placeholder:text-[#8a94a6] focus:border-[#323b55] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prize-quantity"
                className="mb-1.5 block text-xs font-bold text-[#1f2433]"
              >
                จำนวนรางวัล (ชิ้น) <span className="text-rose-600">*</span>
              </label>
              <input
                id="prize-quantity"
                type="number"
                min={minQuantity}
                max={1000}
                aria-invalid={Boolean(errors.quantity)}
                {...register("quantity", {
                  valueAsNumber: true,
                  required: "กรุณาระบุจำนวนรางวัล",
                  min: {
                    value: minQuantity,
                    message: `ต้องไม่น้อยกว่า ${minQuantity} ชิ้น`,
                  },
                  max: {
                    value: 1000,
                    message: "ต้องไม่เกิน 1,000 ชิ้น",
                  },
                })}
                className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm font-semibold text-[#1f2433] tabular-nums focus:outline-none ${
                  errors.quantity
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-[#d6dce8] focus:border-[#323b55]"
                }`}
              />
              {errors.quantity ? (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.quantity.message}
                </p>
              ) : (
                prize &&
                prize.awardedCount > 0 && (
                  <p className="mt-1 text-[11px] font-medium text-[#525a6e]">
                    แจกไปแล้ว {prize.awardedCount} ชิ้น (ต้องไม่น้อยกว่าจำนวนนี้)
                  </p>
                )
              )}
            </div>

            <div>
              <label
                htmlFor="prize-sort"
                className="mb-1.5 block text-xs font-bold text-[#1f2433]"
              >
                ลำดับการแสดงผล
              </label>
              <input
                id="prize-sort"
                type="number"
                min={0}
                max={9999}
                {...register("sortOrder", {
                  valueAsNumber: true,
                  min: 0,
                  max: 9999,
                })}
                className="h-10 w-full rounded-lg border border-[#d6dce8] bg-white px-3.5 text-sm font-semibold text-[#1f2433] tabular-nums focus:border-[#323b55] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#e2e6f0] bg-[#f7f9fc] px-3.5 py-2.5">
            <input
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 accent-[#323b55]"
            />
            <div>
              <p className="text-xs font-bold text-[#1f2433]">
                เปิดใช้งานของรางวัลนี้
              </p>
              <p className="text-[11px] text-[#5c657a]">
                แสดงในตัวเลือกบนเวทีสุ่มจับรางวัล
              </p>
            </div>
          </label>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#e8ebf4] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 cursor-pointer rounded-lg border border-[#d6dce8] bg-white px-4 text-xs font-bold text-[#475375] transition hover:bg-[#f4f6fb]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="h-10 cursor-pointer rounded-lg bg-[#323b55] px-5 text-xs font-bold text-white shadow-[0_4px_12px_rgba(50,59,85,0.28)] transition hover:bg-[#262d42] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending
                ? "กำลังบันทึก..."
                : isEditing
                  ? "บันทึกการแก้ไข"
                  : "เพิ่มของรางวัล"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrizeManagerModal;
