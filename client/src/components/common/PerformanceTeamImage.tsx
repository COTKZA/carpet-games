import { resolveUploadImageUrl } from "@/lib/api";
import type { PerformanceTeam } from "@/types/performance-vote";

interface PerformanceTeamImageProps {
  team: PerformanceTeam;
  /** ขนาดกรอบ และขนาดตัวเลขเมื่อทีมยังไม่มีรูป */
  className: string;
}

/** รูปทีม ถ้ายังไม่มีรูปจะแสดงหมายเลขทีมแทน */
const PerformanceTeamImage = ({
  team,
  className,
}: PerformanceTeamImageProps) =>
  team.imageUrl ? (
    <img
      src={resolveUploadImageUrl(team.imageUrl)}
      alt={`ทีมที่ ${team.teamNo}`}
      className={`bg-[#1e2436] object-cover ${className}`}
    />
  ) : (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center bg-[#323b55] font-['Fredoka','Anuphan',system-ui,sans-serif] font-bold text-[#f3e6c8] tabular-nums ${className}`}
    >
      {team.teamNo}
    </div>
  );

export default PerformanceTeamImage;
