import { useSetPerformanceVoteOpen } from "@/services/admin/performance-vote.service";
import type { PerformanceResults } from "@/types/performance-vote";
import { Power } from "lucide-react";

const VoteOpenButton = ({ results }: { results?: PerformanceResults }) => {
  const setOpenMutation = useSetPerformanceVoteOpen();
  const isOpen = results?.isOpen ?? false;
  const needsMoreTeams = !isOpen && (results?.teams.length ?? 0) < 2;

  return (
    <button
      type="button"
      disabled={!results || needsMoreTeams || setOpenMutation.isPending}
      title={needsMoreTeams ? "ต้องมีอย่างน้อย 2 ทีมจึงจะเปิดโหวตได้" : undefined}
      onClick={() => setOpenMutation.mutate(!isOpen)}
      className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
        isOpen
          ? "bg-amber-700 hover:bg-amber-800"
          : "bg-emerald-700 hover:bg-emerald-800"
      }`}
    >
      <Power aria-hidden="true" className="h-4 w-4" />
      <span>{isOpen ? "ปิดโหวต" : "เปิดโหวต"}</span>
    </button>
  );
};

export default VoteOpenButton;
