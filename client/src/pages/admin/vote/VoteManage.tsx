import CandidateModal from "@/components/admin/vote/CandidateModal";
import {
  resolveVoteImageUrl,
  useAdminVoteRealtimeSync,
  useAdminVoteResults,
  useCreateVoteCandidate,
  useDeleteVoteCandidate,
  useUpdateVoteCandidate,
  useUpdateVoteSettings,
} from "@/services/admin/vote.service";
import type { VoteCandidateResult } from "@/types/vote";
import {
  Edit3,
  ImagePlus,
  Power,
  Radio,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";

interface VoteSettingsFormValues {
  title: string;
  description: string;
}

const VoteManage = () => {
  useAdminVoteRealtimeSync();
  const { data, isLoading } = useAdminVoteResults();
  const updateSettingsMutation = useUpdateVoteSettings();
  const createCandidateMutation = useCreateVoteCandidate();
  const updateCandidateMutation = useUpdateVoteCandidate();
  const deleteCandidateMutation = useDeleteVoteCandidate();

  const settings = data?.settings;
  const candidates = data?.candidates ?? [];
  const isOpen = settings?.isOpen ?? false;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VoteSettingsFormValues>({
    defaultValues: {
      title: "",
      description: "",
    },
    values: settings
      ? {
          title: settings.title,
          description: settings.description ?? "",
        }
      : undefined,
    resetOptions: {
      keepDirtyValues: true,
    },
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] =
    useState<VoteCandidateResult | null>(null);
  const [deletingCandidate, setDeletingCandidate] =
    useState<VoteCandidateResult | null>(null);

  const onSaveSettings = (values: VoteSettingsFormValues) => {
    const trimmedTitle = values.title.trim();
    const trimmedDescription = values.description.trim();
    if (!trimmedTitle) return;

    updateSettingsMutation.mutate(
      {
        title: trimmedTitle,
        description: trimmedDescription,
      },
      {
        onSuccess: () => {
          reset({
            title: trimmedTitle,
            description: trimmedDescription,
          });
        },
      },
    );
  };

  const handleOpenCreate = () => {
    setEditingCandidate(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (candidate: VoteCandidateResult) => {
    setEditingCandidate(candidate);
    setIsModalOpen(true);
  };

  const handleModalSubmit = (formData: FormData) => {
    if (editingCandidate) {
      updateCandidateMutation.mutate(
        { id: editingCandidate.id, formData },
        {
          onSuccess: () => {
            setIsModalOpen(false);
            setEditingCandidate(null);
          },
        },
      );
    } else {
      createCandidateMutation.mutate(formData, {
        onSuccess: () => {
          setIsModalOpen(false);
        },
      });
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingCandidate) return;
    deleteCandidateMutation.mutate(deletingCandidate.id, {
      onSuccess: () => setDeletingCandidate(null),
    });
  };

  const orderedCandidates = [...candidates].sort(
    (a, b) => a.orderNo - b.orderNo,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            จัดการรูปภาพผู้เข้าโหวต
          </h1>
          <p className="mt-1 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            อัปโหลดรูปภาพ (แปลงเป็น .webp และเรียงลำดับอัตโนมัติ) พร้อมตั้งค่าเปิด-ปิดการโหวต
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/vote/results"
            className="inline-flex items-center gap-2 rounded-xl border border-[#d6dce8] bg-white px-4 py-2.5 text-sm font-bold text-[#323b55] shadow-xs transition hover:bg-[#f4f6fb]"
          >
            <Radio aria-hidden="true" className="h-4 w-4 text-emerald-600" />
            <span>ดูผลโหวต Realtime</span>
          </Link>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#323b55] px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-0.5"
          >
            <ImagePlus aria-hidden="true" className="h-4 w-4" />
            <span>อัปโหลดรูปเพิ่ม</span>
          </button>
        </div>
      </div>

      {/* Voting Activity Settings Card */}
      <section
        aria-label="ตั้งค่ากิจกรรมโหวต"
        className="rounded-2xl border border-[#e3e7f1] bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0f7] pb-4">
          <div>
            <h2 className="text-base font-bold text-[#1f2433]">
              ตั้งค่าหัวข้อและสถานะการโหวต
            </h2>
            <p className="text-xs text-[#667085]">
              การเปลี่ยนแปลงจะมีผลบนหน้าโหวตของพนักงานทันทีแบบ Realtime
            </p>
          </div>

          <button
            type="button"
            disabled={updateSettingsMutation.isPending}
            onClick={() => updateSettingsMutation.mutate({ isOpen: !isOpen })}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white transition disabled:opacity-60 ${
              isOpen
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            <Power aria-hidden="true" className="h-4 w-4" />
            <span>
              {isOpen
                ? "กำลังเปิดรับโหวต (คลิกเพื่อปิด)"
                : "ปิดอยู่ (คลิกเพื่อเปิดรับโหวต)"}
            </span>
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(onSaveSettings)(e)}
          noValidate
          className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <label
              htmlFor="vote-settings-title"
              className="mb-1.5 block text-xs font-bold text-[#323b55]"
            >
              ชื่อหัวข้อกิจกรรมโหวต
            </label>
            <input
              id="vote-settings-title"
              type="text"
              maxLength={255}
              placeholder="เช่น กิจกรรมโหวตขวัญใจประจำปี"
              aria-invalid={Boolean(errors.title)}
              {...register("title", {
                required: "กรุณาระบุชื่อหัวข้อกิจกรรมโหวต",
                validate: (value) =>
                  value.trim().length > 0 || "กรุณาระบุชื่อหัวข้อกิจกรรมโหวต",
                maxLength: {
                  value: 255,
                  message: "ความยาวต้องไม่เกิน 255 ตัวอักษร",
                },
              })}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#1f2433] focus:outline-none ${
                errors.title
                  ? "border-red-400 focus:border-red-500"
                  : "border-[#d6dce8] focus:border-[#323b55]"
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="lg:col-span-5">
            <label
              htmlFor="vote-settings-desc"
              className="mb-1.5 block text-xs font-bold text-[#323b55]"
            >
              คำอธิบายสั้นสำหรับพนักงาน
            </label>
            <input
              id="vote-settings-desc"
              type="text"
              maxLength={2000}
              placeholder="เช่น เลือกผู้เข้าประกวดที่คุณชื่นชอบได้ 1 ท่าน"
              aria-invalid={Boolean(errors.description)}
              {...register("description", {
                maxLength: {
                  value: 2000,
                  message: "ความยาวต้องไม่เกิน 2,000 ตัวอักษร",
                },
              })}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#1f2433] focus:outline-none ${
                errors.description
                  ? "border-red-400 focus:border-red-500"
                  : "border-[#d6dce8] focus:border-[#323b55]"
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="flex items-start lg:col-span-2 lg:pt-[22px]">
            <button
              type="submit"
              disabled={updateSettingsMutation.isPending}
              className="flex h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#323b55] px-4 text-sm font-bold text-white transition hover:bg-[#272f45] disabled:opacity-60"
            >
              <Save aria-hidden="true" className="h-4 w-4" />
              <span>บันทึก</span>
            </button>
          </div>
        </form>
      </section>

      {/* Candidates Photo Grid */}
      <section aria-label="รูปภาพผู้เข้าโหวตทั้งหมด">
        {isLoading ? (
          <div className="rounded-2xl border border-[#e3e7f1] bg-white p-12 text-center text-sm font-semibold text-[#525a6e]">
            กำลังโหลดรูปภาพผู้เข้าโหวต...
          </div>
        ) : orderedCandidates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cfd6e6] bg-white p-12 text-center">
            <ImagePlus
              aria-hidden="true"
              className="mx-auto h-10 w-10 text-[#98a2b3]"
            />
            <p className="mt-3 text-base font-bold text-[#1f2433]">
              ยังไม่มีรูปภาพผู้เข้าโหวต
            </p>
            <p className="mt-1 text-sm text-[#667085]">
              กดปุ่ม "อัปโหลดรูปเพิ่ม" เพื่ออัปโหลดรูปภาพ (.webp) และเริ่มสร้างรายการโหวต
            </p>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#323b55] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#272f45]"
            >
              <ImagePlus aria-hidden="true" className="h-4 w-4" />
              <span>อัปโหลดรูปแรก</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {orderedCandidates.map((candidate) => (
              <article
                key={candidate.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#e3e7f1] bg-white shadow-xs transition hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1e2436]">
                  <img
                    src={resolveVoteImageUrl(candidate.imageUrl)}
                    alt={`หมายเลข ${candidate.orderNo}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />

                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-[#1e2436]/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                      หมายเลข {candidate.orderNo}
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold shadow ${
                        candidate.isActive
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-600 text-white"
                      }`}
                    >
                      {candidate.isActive ? "แสดงอยู่" : "ซ่อนอยู่"}
                    </span>
                  </div>

                  <div className="absolute right-3 bottom-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#1f2433] shadow tabular-nums">
                    {candidate.voteCount.toLocaleString("th-TH")} โหวต (
                    {candidate.percentage}%)
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 p-4">
                  <span className="text-sm font-bold text-[#1f2433]">
                    หมายเลข {candidate.orderNo}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(candidate)}
                      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d6dce8] px-3 py-2 text-xs font-bold text-[#323b55] transition hover:bg-[#f4f6fb]"
                    >
                      <Edit3 aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>แก้ไข</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingCandidate(candidate)}
                      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>ลบ</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <CandidateModal
          candidate={editingCandidate}
          isSubmitting={
            createCandidateMutation.isPending ||
            updateCandidateMutation.isPending
          }
          onClose={() => {
            setIsModalOpen(false);
            setEditingCandidate(null);
          }}
          onSubmit={handleModalSubmit}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingCandidate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-candidate-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e8ebf4] px-5 py-4">
              <h2
                id="delete-candidate-title"
                className="text-base font-bold text-red-700"
              >
                ยืนยันการลบรูปผู้เข้าโหวต
              </h2>
              <button
                type="button"
                onClick={() => setDeletingCandidate(null)}
                disabled={deleteCandidateMutation.isPending}
                aria-label="ปิดหน้าต่าง"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#667085] hover:bg-[#f0f3fa]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-sm text-[#475375]">
                ต้องการลบรูป{" "}
                <span className="font-bold text-[#1f2433]">
                  หมายเลข {deletingCandidate.orderNo}
                </span>{" "}
                พร้อมไฟล์รูปภาพ .webp ออกจากระบบใช่หรือไม่?
                {deletingCandidate.voteCount > 0 && (
                  <span className="mt-2 block font-semibold text-red-600">
                    หมายเหตุ: คะแนนโหวตจำนวน {deletingCandidate.voteCount} คะแนนของหมายเลขนี้จะถูกลบไปด้วย
                  </span>
                )}
              </p>

              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeletingCandidate(null)}
                  disabled={deleteCandidateMutation.isPending}
                  className="cursor-pointer rounded-xl border border-[#d6dce8] px-4 py-2 text-sm font-bold text-[#475375] hover:bg-[#f4f6fb]"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deleteCandidateMutation.isPending}
                  className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {deleteCandidateMutation.isPending
                    ? "กำลังลบ..."
                    : "ยืนยันลบ"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoteManage;
