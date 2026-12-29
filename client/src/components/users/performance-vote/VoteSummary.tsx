import PerformanceTeamImage from "@/components/common/PerformanceTeamImage";
import type { PerformanceTeam } from "@/types/performance-vote";

interface VoteSummaryProps {
  beautyTeam: PerformanceTeam | undefined;
  creativeTeam: PerformanceTeam | undefined;
  onEditBeauty?: () => void;
  onEditCreative?: () => void;
}

const VoteSummary = ({
  beautyTeam,
  creativeTeam,
  onEditBeauty,
  onEditCreative,
}: VoteSummaryProps) => {
  const rows = [
    { topic: "สวยงาม", team: beautyTeam, onEdit: onEditBeauty },
    { topic: "สร้างสรรค์", team: creativeTeam, onEdit: onEditCreative },
  ];

  return (
    <ul className="w-full space-y-3 text-left">
      {rows.map(({ topic, team, onEdit }) => (
        <li
          key={topic}
          className="flex items-center gap-4 rounded-2xl bg-white p-3"
        >
          {team && (
            <PerformanceTeamImage
              team={team}
              className="h-20 w-24 shrink-0 rounded-xl text-4xl"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#525a6e]">{topic}</p>
            <p className="text-xl font-bold text-[#1f2433]">
              {team ? `ทีมที่ ${team.teamNo}` : "ไม่พบทีมนี้แล้ว"}
            </p>
          </div>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              aria-label={`แก้ไขหัวข้อ${topic}`}
              className="h-11 cursor-pointer rounded-xl px-3 text-sm font-bold text-[#323b55] underline underline-offset-4 hover:bg-[#f0f3fa]"
            >
              แก้ไข
            </button>
          )}
        </li>
      ))}
    </ul>
  );
};

export default VoteSummary;
