import EligibilityConfirmModal from "@/components/admin/lucky-draw/EligibilityConfirmModal";
import { useLuckyDrawStage } from "@/contexts/luckyDrawStageStore";
import { useLuckySelectableUsers } from "@/services/admin/lucky-draw.service";
import { toBallLabel } from "@/utils/luckyDrawHelpers";
import { toastSuccess } from "@/utils/toast";
import { Building2, Loader2, RotateCcw, UserCheck } from "lucide-react";
import { useMemo, useState } from "react";

type RestoreTarget =
  { type: "one"; userId: number; name: string } | { type: "all" };

const DisqualifiedUsersPanel = () => {
  const {
    disqualifiedUserIds,
    restoreDisqualifiedUser,
    clearDisqualifiedUsers,
  } = useLuckyDrawStage();
  const count = disqualifiedUserIds.length;

  const {
    data: usersRes,
    isLoading,
    isError,
    refetch,
  } = useLuckySelectableUsers({ enabled: count > 0 });
  const [target, setTarget] = useState<RestoreTarget | null>(null);

  // ยึดตาม id ที่ถูกตัดสิทธิ์ คนที่ถูกลบออกจากระบบไปแล้วจึงยังแสดงและคืนสิทธิ์ได้
  const rows = useMemo(() => {
    const usersById = new Map((usersRes?.data ?? []).map((u) => [u.id, u]));
    return disqualifiedUserIds.map((id) => {
      const user = usersById.get(id);
      return {
        id,
        ballLabel: toBallLabel(user?.employeeId ?? "", id),
        employeeId: user?.employeeId ?? "-",
        name: user?.fullName ?? "ไม่พบข้อมูลพนักงาน",
        department: user?.department ?? "-",
      };
    });
  }, [disqualifiedUserIds, usersRes?.data]);

  const handleConfirm = () => {
    if (!target) return;
    if (target.type === "one") {
      restoreDisqualifiedUser(target.userId);
      toastSuccess(`คืนสิทธิ์ให้ ${target.name} แล้ว`);
    } else {
      clearDisqualifiedUsers();
      toastSuccess(`คืนสิทธิ์ทั้งหมด ${count} คนแล้ว`);
    }
    setTarget(null);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e6f0] px-5 py-4">
        <div>
          <h2 className="text-sm font-bold text-[#1f2433]">
            ผู้ถูกตัดสิทธิ์ชั่วคราว
          </h2>
          <p className="mt-0.5 text-xs text-[#5c5c6b]">
            คนที่ถูกตัดสิทธิ์จากแท็บรายชื่อ ไม่อยู่ในงาน หรือถูกสุ่มใหม่
            ลูกบอลจะไม่อยู่ในตู้จนกว่าจะคืนสิทธิ์
          </p>
        </div>
        {count > 0 && (
          <button
            type="button"
            onClick={() => setTarget({ type: "all" })}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-3.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:outline-none"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            <span>คืนสิทธิ์ทั้งหมด</span>
          </button>
        )}
      </div>

      {count === 0 ? (
        <div className="px-4 py-14 text-center text-sm text-[#5c5c6b]">
          <UserCheck
            aria-hidden="true"
            className="mx-auto mb-2.5 h-8 w-8 text-[#9aa3b5]"
          />
          <p className="font-semibold text-[#1f2433]">ไม่มีผู้ถูกตัดสิทธิ์</p>
          <p className="mt-1 text-xs text-[#6b7488]">
            ทุกคนในแท็บรายชื่อผู้มีสิทธิ์จะได้ขึ้นเวทีจับรางวัล
          </p>
        </div>
      ) : isLoading ? (
        <div className="flex flex-col items-center justify-center gap-2 px-4 py-14 text-center text-sm text-[#5c5c6b]">
          <Loader2
            aria-hidden="true"
            className="h-5 w-5 animate-spin text-[#323b55]"
          />
          <span>กำลังโหลดรายชื่อผู้ถูกตัดสิทธิ์...</span>
        </div>
      ) : isError && !usersRes ? (
        <div className="px-4 py-14 text-center text-sm text-[#5c5c6b]">
          <p className="font-semibold text-[#1f2433]">
            โหลดรายชื่อผู้ถูกตัดสิทธิ์ไม่สำเร็จ
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-3.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:outline-none"
          >
            ลองใหม่
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e2e6f0] bg-[#f4f6fb] text-xs font-bold text-[#475375]">
              <tr>
                <th className="w-24 px-5 py-3.5">ลูกบอล</th>
                <th className="w-36 px-4 py-3.5">รหัสพนักงาน</th>
                <th className="px-4 py-3.5">ชื่อ-นามสกุล</th>
                <th className="px-4 py-3.5">แผนก</th>
                <th className="w-36 px-5 py-3.5 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eaedf5]">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-[#f7f8fc]"
                >
                  <td className="px-5 py-3 font-mono text-xs font-bold text-[#323b55] tabular-nums">
                    #{row.ballLabel}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#525a6e] tabular-nums">
                    {row.employeeId}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#1f2433]">
                    {row.name}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#525a6e]">
                    <span className="inline-flex items-center gap-1.5">
                      <Building2
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-[#8a94a6]"
                      />
                      {row.department}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setTarget({
                          type: "one",
                          userId: row.id,
                          name: row.name,
                        })
                      }
                      aria-label={`คืนสิทธิ์ให้ ${row.name}`}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-3 text-xs font-bold whitespace-nowrap text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:outline-none"
                    >
                      <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>คืนสิทธิ์</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {target && (
        <EligibilityConfirmModal
          action="restore"
          title={
            target.type === "one"
              ? "คืนสิทธิ์จับรางวัล?"
              : "คืนสิทธิ์จับรางวัลทั้งหมด?"
          }
          onConfirm={handleConfirm}
          onClose={() => setTarget(null)}
        >
          <strong className="font-bold text-[#1f2433]">
            {target.type === "one"
              ? target.name
              : `ผู้ถูกตัดสิทธิ์ ${count} คน`}
          </strong>{" "}
          จะกลับไปอยู่ในตู้และมีโอกาสถูกสุ่มได้อีกครั้ง
        </EligibilityConfirmModal>
      )}
    </div>
  );
};

export default DisqualifiedUsersPanel;
