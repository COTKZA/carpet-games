import ConfirmDangerModal from "@/components/admin/performance-vote/ConfirmDangerModal";
import PerformanceTeamModal from "@/components/admin/performance-vote/PerformanceTeamModal";
import PerformanceVoteQrModal from "@/components/admin/performance-vote/PerformanceVoteQrModal";
import VoteOpenButton from "@/components/admin/performance-vote/VoteOpenButton";
import PerformanceTeamImage from "@/components/common/PerformanceTeamImage";
import {
  useDeletePerformanceTeam,
  usePerformanceResults,
  usePerformanceResultsRealtimeSync,
  useSavePerformanceTeam,
} from "@/services/admin/performance-vote.service";
import type { PerformanceTeamResult } from "@/types/performance-vote";
import { Pencil, Plus, QrCode, Radio, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

const PerformanceVoteManage = () => {
  usePerformanceResultsRealtimeSync();
  const { data, isError, refetch } = usePerformanceResults();
  const saveTeamMutation = useSavePerformanceTeam();
  const deleteTeamMutation = useDeletePerformanceTeam();

  // "new" คือกำลังเพิ่มทีมใหม่
  const [editing, setEditing] = useState<PerformanceTeamResult | "new" | null>(
    null,
  );
  const [deleting, setDeleting] = useState<PerformanceTeamResult | null>(null);
  const [isQrOpen, setIsQrOpen] = useState(false);

  const teams = data?.teams ?? [];
  const nextTeamNo = (teams[teams.length - 1]?.teamNo ?? 0) + 1;
  const editingTeam = editing === "new" ? undefined : (editing ?? undefined);
  const deletingHasVotes = Boolean(
    deleting && deleting.beautyVotes + deleting.creativeVotes > 0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24]">
            จัดการทีมการแสดง
          </h1>
          {data && (
            <p className="mt-1 text-sm font-semibold text-[#525a6e]">
              {teams.length} ทีม{" "}
              <span className={data.isOpen ? "text-emerald-700" : ""}>
                {data.isOpen ? "กำลังเปิดโหวต" : "ปิดโหวตอยู่"}
              </span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <VoteOpenButton results={data} />
          <Link
            to="/admin/performance-vote/results"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#d6dce8] bg-white px-4 text-sm font-bold text-[#323b55] transition hover:bg-[#f4f6fb]"
          >
            <Radio aria-hidden="true" className="h-4 w-4" />
            <span>ดูผลโหวต</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsQrOpen(true)}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#d6dce8] bg-white px-4 text-sm font-bold text-[#323b55] transition hover:bg-[#f4f6fb]"
          >
            <QrCode aria-hidden="true" className="h-4 w-4" />
            <span>QR Code</span>
          </button>
          <button
            type="button"
            disabled={!data}
            onClick={() => setEditing("new")}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#323b55] px-4 text-sm font-bold text-white transition hover:bg-[#272f45] disabled:opacity-60"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>เพิ่มทีม</span>
          </button>
        </div>
      </div>

      {!data ? (
        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-12 text-center text-sm font-semibold text-[#525a6e]">
          {isError ? (
            <>
              <p>โหลดทีมไม่สำเร็จ</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-2 cursor-pointer font-bold text-[#323b55] underline"
              >
                ลองใหม่
              </button>
            </>
          ) : (
            <p>กำลังโหลดทีม...</p>
          )}
        </div>
      ) : teams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cfd6e6] bg-white p-12 text-center">
          <p className="text-base font-bold text-[#1f2433]">ยังไม่มีทีม</p>
          <p className="mt-1 text-sm text-[#667085]">
            เพิ่มอย่างน้อย 2 ทีมจึงจะเปิดโหวตได้
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {teams.map((team) => (
            <li
              key={team.id}
              className="overflow-hidden rounded-2xl border border-[#e3e7f1] bg-white"
            >
              <PerformanceTeamImage
                team={team}
                className="aspect-4/3 w-full text-7xl"
              />
              <div className="flex items-center justify-between gap-2 p-4">
                <p className="text-base font-bold text-[#1f2433]">
                  ทีมที่ {team.teamNo}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(team)}
                    aria-label={`แก้ไขทีมที่ ${team.teamNo}`}
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#d6dce8] text-[#323b55] transition hover:bg-[#f4f6fb]"
                  >
                    <Pencil aria-hidden="true" className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(team)}
                    aria-label={`ลบทีมที่ ${team.teamNo}`}
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-red-200 text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <PerformanceTeamModal
          team={editingTeam}
          nextTeamNo={nextTeamNo}
          isSubmitting={saveTeamMutation.isPending}
          onClose={() => setEditing(null)}
          onSubmit={(formData) =>
            saveTeamMutation.mutate(
              { id: editingTeam?.id, formData },
              { onSuccess: () => setEditing(null) },
            )
          }
        />
      )}

      {deleting && (
        <ConfirmDangerModal
          title={`ลบทีมที่ ${deleting.teamNo}`}
          confirmLabel="ลบทีม"
          isPending={deleteTeamMutation.isPending}
          onClose={() => setDeleting(null)}
          onConfirm={
            deletingHasVotes
              ? undefined
              : () =>
                  deleteTeamMutation.mutate(deleting.id, {
                    onSuccess: () => setDeleting(null),
                  })
          }
        >
          {deletingHasVotes
            ? "ทีมนี้มีคะแนนแล้วจึงลบไม่ได้ ถ้าต้องการลบ ให้ล้างคะแนนที่หน้าผลโหวตก่อน"
            : "ทีมและรูปของทีมจะถูกลบถาวร"}
        </ConfirmDangerModal>
      )}

      {isQrOpen && (
        <PerformanceVoteQrModal onClose={() => setIsQrOpen(false)} />
      )}
    </div>
  );
};

export default PerformanceVoteManage;
