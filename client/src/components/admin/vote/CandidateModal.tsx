import { resolveVoteImageUrl } from "@/services/admin/vote.service";
import type { VoteCandidateResult } from "@/types/vote";
import { ImagePlus, UploadCloud, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { useForm, useWatch } from "react-hook-form";

interface CandidateModalProps {
  candidate?: VoteCandidateResult | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (formData: FormData) => void;
}

interface CandidateFormValues {
  image: File | null;
  isActive: boolean;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const CandidateModal = ({
  candidate,
  isSubmitting,
  onClose,
  onSubmit,
}: CandidateModalProps) => {
  const isEditing = Boolean(candidate);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectPreviewUrlRef = useRef<string | null>(null);

  const [objectPreviewUrl, setObjectPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CandidateFormValues>({
    defaultValues: {
      image: null,
      isActive: candidate?.isActive ?? true,
    },
  });

  const selectedFile = useWatch({ control, name: "image" });
  const previewUrl =
    objectPreviewUrl ?? (candidate ? resolveVoteImageUrl(candidate.imageUrl) : "");

  useEffect(() => {
    return () => {
      if (objectPreviewUrlRef.current) {
        URL.revokeObjectURL(objectPreviewUrlRef.current);
      }
    };
  }, []);

  const applyFile = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
      setError("image", {
        type: "validate",
        message: "รองรับเฉพาะไฟล์รูปภาพ JPG, PNG, WebP, GIF หรือ AVIF เท่านั้น",
      });
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("image", {
        type: "validate",
        message: "ไฟล์รูปภาพต้องมีขนาดไม่เกิน 10 MB",
      });
      return;
    }

    clearErrors("image");
    setValue("image", file, { shouldDirty: true, shouldValidate: true });

    if (objectPreviewUrlRef.current) {
      URL.revokeObjectURL(objectPreviewUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    objectPreviewUrlRef.current = nextUrl;
    setObjectPreviewUrl(nextUrl);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    applyFile(event.target.files?.[0]);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    applyFile(event.dataTransfer.files?.[0]);
  };

  const handleFormSubmit = (values: CandidateFormValues) => {
    if (!isEditing && !values.image) {
      setError("image", {
        type: "required",
        message: "กรุณาอัปโหลดรูปภาพผู้เข้าโหวต",
      });
      return;
    }

    const formData = new FormData();
    if (isEditing) {
      formData.append("isActive", String(values.isActive));
    }
    if (values.image) {
      formData.append("image", values.image);
    }

    onSubmit(formData);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e8ebf4] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#323b55] text-white">
              <ImagePlus aria-hidden="true" className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="candidate-modal-title"
                className="text-base font-bold text-[#1f2433]"
              >
                {isEditing
                  ? `แก้ไขรูปภาพ หมายเลข ${candidate?.orderNo}`
                  : "อัปโหลดรูปผู้เข้าโหวต"}
              </h2>
              <p className="text-xs text-[#667085]">
                ระบบจะเรียงลำดับอัตโนมัติและแปลงเป็นไฟล์ .webp ให้ทันที
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="ปิดหน้าต่าง"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#667085] transition hover:bg-[#f0f3fa] hover:text-[#1f2433]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(handleFormSubmit)(e)}
          noValidate
          className="space-y-4 p-5"
        >
          {errors.image?.message && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {errors.image.message}
            </div>
          )}

          {/* Image Upload Dropzone */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#323b55]">
              รูปภาพผู้เข้าโหวต{" "}
              {!isEditing && <span className="text-red-500">*</span>}
            </label>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition ${
                isDragging
                  ? "border-[#323b55] bg-[#eef2fb]"
                  : errors.image
                    ? "border-red-400 bg-red-50/40"
                    : "border-[#cfd6e6] bg-[#f8f9fc] hover:border-[#323b55]/60"
              } ${previewUrl ? "h-64" : "h-52 p-5"}`}
            >
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="ตัวอย่างรูปผู้เข้าโหวต"
                    className="h-full w-full bg-[#1e2436] object-contain"
                  />
                  <div className="absolute right-2.5 bottom-2.5 rounded-lg bg-[#1e2436]/85 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs">
                    คลิกเพื่อเปลี่ยนรูปภาพ
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <UploadCloud
                    aria-hidden="true"
                    className="mx-auto h-10 w-10 text-[#475375]"
                  />
                  <p className="mt-2.5 text-sm font-bold text-[#1f2433]">
                    คลิกเลือกรูปภาพ หรือลากไฟล์มาวางที่นี่
                  </p>
                  <p className="mt-1 text-xs text-[#667085]">
                    รองรับ JPG, PNG, WebP, GIF, AVIF (ไม่เกิน 10 MB) → แปลงเป็น{" "}
                    <span className="font-bold text-[#323b55]">.webp</span>
                  </p>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {selectedFile && (
              <p className="mt-1.5 text-xs font-medium text-[#525a6e]">
                ไฟล์ที่เลือก: {selectedFile.name} (
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>

          {/* Active Toggle when editing */}
          {isEditing && (
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#e8ebf4] bg-[#f8f9fc] px-4 py-3">
              <div>
                <p className="text-sm font-bold text-[#1f2433]">
                  แสดงในหน้าโหวตของพนักงาน
                </p>
                <p className="text-xs text-[#667085]">
                  ปิดตัวเลือกนี้หากต้องการซ่อนรูปนี้ชั่วคราว
                </p>
              </div>
              <input
                type="checkbox"
                {...register("isActive")}
                className="h-4 w-4 accent-[#323b55]"
              />
            </label>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#e8ebf4] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="cursor-pointer rounded-xl border border-[#d6dce8] px-4 py-2.5 text-sm font-bold text-[#475375] transition hover:bg-[#f4f6fb]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded-xl bg-[#323b55] px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_#1c2233] transition hover:bg-[#272f45] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "กำลังบันทึก..."
                : isEditing
                  ? "บันทึกการแก้ไข"
                  : "อัปโหลดรูปเข้าโหวต"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CandidateModal;
