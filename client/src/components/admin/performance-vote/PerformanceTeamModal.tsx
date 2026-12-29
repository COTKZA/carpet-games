import { resolveUploadImageUrl } from "@/lib/api";
import type { PerformanceTeam } from "@/types/performance-vote";
import { UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

interface PerformanceTeamModalProps {
  /** ไม่ส่งมาคือเพิ่มทีมใหม่ */
  team?: PerformanceTeam;
  nextTeamNo: number;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (formData: FormData) => void;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const PerformanceTeamModal = ({
  team,
  nextTeamNo,
  isSubmitting,
  onClose,
  onSubmit,
}: PerformanceTeamModalProps) => {
  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const newImageUrl = image?.url;
  const previewUrl = newImageUrl ?? resolveUploadImageUrl(team?.imageUrl);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ teamNo: number }>({
    defaultValues: { teamNo: team?.teamNo ?? nextTeamNo },
  });

  useEffect(() => {
    if (!newImageUrl) return;
    return () => URL.revokeObjectURL(newImageUrl);
  }, [newImageUrl]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setImageError("รองรับเฉพาะรูป JPG, PNG และ WebP");
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setImageError("รูปต้องมีขนาดไม่เกิน 10 MB");
      return;
    }
    setImageError(null);
    setImage({ file, url: URL.createObjectURL(file) });
  };

  const handleSave = ({ teamNo }: { teamNo: number }) => {
    const formData = new FormData();
    formData.append("teamNo", String(teamNo));
    if (image) formData.append("image", image.file);
    onSubmit(formData);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="performance-team-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <form
        noValidate
        onSubmit={(e) => void handleSubmit(handleSave)(e)}
        className="max-h-full w-full max-w-md space-y-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
      >
        <h2
          id="performance-team-title"
          className="text-lg font-bold text-[#1f2433]"
        >
          {team ? `แก้ไขทีมที่ ${team.teamNo}` : "เพิ่มทีมการแสดง"}
        </h2>

        <div>
          <label
            htmlFor="performance-team-no"
            className="mb-1.5 block text-sm font-bold text-[#323b55]"
          >
            หมายเลขทีม
          </label>
          <input
            id="performance-team-no"
            type="number"
            inputMode="numeric"
            min={1}
            max={9999}
            autoFocus
            aria-invalid={Boolean(errors.teamNo)}
            {...register("teamNo", {
              valueAsNumber: true,
              validate: (value) =>
                (Number.isInteger(value) && value >= 1 && value <= 9999) ||
                "หมายเลขทีมต้องเป็นจำนวนเต็ม 1 ถึง 9999",
            })}
            className={`h-11 w-full rounded-xl border px-3.5 text-base font-semibold text-[#1f2433] focus:outline-none ${
              errors.teamNo
                ? "border-red-400 focus:border-red-500"
                : "border-[#d6dce8] focus:border-[#323b55]"
            }`}
          />
          {errors.teamNo && (
            <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
              {errors.teamNo.message}
            </p>
          )}
        </div>

        <div>
          <p className="mb-1.5 text-sm font-bold text-[#323b55]">
            รูปทีม <span className="font-medium text-[#667085]">(ใส่ทีหลังได้)</span>
          </p>
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files[0]);
            }}
            className={`relative flex h-56 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-[#f8f9fc] text-center transition focus-within:border-[#323b55] hover:border-[#323b55] ${
              imageError ? "border-red-400" : "border-[#cfd6e6]"
            }`}
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="ตัวอย่างรูปทีม"
                className="h-full w-full object-contain"
              />
            ) : (
              <>
                <UploadCloud
                  aria-hidden="true"
                  className="h-9 w-9 text-[#475375]"
                />
                <span className="mt-2 text-sm font-bold text-[#1f2433]">
                  เลือกรูป หรือลากรูปมาวาง
                </span>
              </>
            )}
            <input
              type="file"
              accept={ACCEPTED_TYPES.join(",")}
              aria-label="เลือกรูปทีม"
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="sr-only"
            />
          </label>
          {imageError ? (
            <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
              {imageError}
            </p>
          ) : (
            <p className="mt-1 text-xs text-[#667085]">
              JPG, PNG หรือ WebP ไม่เกิน 10 MB
              {previewUrl && " กดที่รูปเพื่อเปลี่ยน"}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-11 cursor-pointer rounded-xl border border-[#d6dce8] px-4 text-sm font-bold text-[#475375] hover:bg-[#f4f6fb] disabled:opacity-60"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-11 cursor-pointer rounded-xl bg-[#323b55] px-5 text-sm font-bold text-white hover:bg-[#272f45] disabled:opacity-60"
          >
            {isSubmitting ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PerformanceTeamModal;
