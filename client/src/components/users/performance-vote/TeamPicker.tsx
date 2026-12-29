import PerformanceTeamImage from "@/components/common/PerformanceTeamImage";
import type { PerformanceTeam } from "@/types/performance-vote";
import { Check } from "lucide-react";

interface TeamPickerProps {
  label: string;
  teams: PerformanceTeam[];
  selectedId: number | null;
  /** ทีมที่เลือกในหัวข้อสวยงามแล้ว กดซ้ำไม่ได้ */
  lockedId: number | null;
  onSelect: (teamId: number) => void;
}

const TeamPicker = ({
  label,
  teams,
  selectedId,
  lockedId,
  onSelect,
}: TeamPickerProps) => (
  <div
    role="group"
    aria-label={label}
    className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
  >
    {teams.map((team) => {
      const isSelected = team.id === selectedId;
      const isLocked = team.id === lockedId;

      return (
        <button
          key={team.id}
          type="button"
          disabled={isLocked}
          aria-pressed={isSelected}
          onClick={() => onSelect(team.id)}
          className={`relative flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white text-left ring-4 transition focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed ${
            isSelected ? "ring-[#e5c878]" : "ring-transparent"
          }`}
        >
          <PerformanceTeamImage
            team={team}
            className={`aspect-4/3 w-full text-6xl ${isLocked ? "opacity-35 grayscale" : ""}`}
          />
          <span className="flex min-h-14 w-full flex-col justify-center px-3 py-2">
            <span
              className={`text-base font-bold ${isLocked ? "text-[#667085]" : "text-[#1f2433]"}`}
            >
              ทีมที่ {team.teamNo}
            </span>
            {isLocked && (
              <span className="text-xs font-semibold text-[#667085]">
                เลือกในหัวข้อสวยงามแล้ว
              </span>
            )}
          </span>
          {isSelected && (
            <span className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#e5c878] text-[#1e2436]">
              <Check aria-hidden="true" className="h-5 w-5" strokeWidth={3} />
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export default TeamPicker;
