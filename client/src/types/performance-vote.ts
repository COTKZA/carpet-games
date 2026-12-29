export type PerformanceVoteCategory = "beauty" | "creative";

export interface PerformanceTeam {
  id: number;
  teamNo: number;
  imageUrl: string | null;
}

export interface PerformancePublicState {
  isOpen: boolean;
  teams: PerformanceTeam[];
}

export interface MyPerformanceVote {
  beautyTeamId: number;
  creativeTeamId: number;
}

export interface PerformanceVoterState extends PerformancePublicState {
  myVote: MyPerformanceVote | null;
}

export interface PerformanceTeamResult extends PerformanceTeam {
  beautyVotes: number;
  creativeVotes: number;
}

export interface PerformanceResults {
  isOpen: boolean;
  totalVoters: number;
  teams: PerformanceTeamResult[];
  updatedAt: string;
}

export interface PerformanceVoteQr {
  voteUrl: string;
  qrDataUrl: string;
}
