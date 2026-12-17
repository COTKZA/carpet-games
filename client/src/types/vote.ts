export interface VoteSettings {
  title: string;
  description: string | null;
  isOpen: boolean;
  updatedAt: string;
}

export interface VoteCandidatePublic {
  id: number;
  orderNo: number;
  imageUrl: string;
}

export interface MyVoteRecord {
  candidateId: number;
  votedAt: string;
}

export interface UserVoteStateResponse {
  settings: VoteSettings;
  candidates: VoteCandidatePublic[];
  myVote: MyVoteRecord | null;
}

export interface VoteCandidateResult extends VoteCandidatePublic {
  isActive: boolean;
  voteCount: number;
  percentage: number;
  rank: number;
  createdAt: string;
}

export interface RecentVoteItem {
  id: number;
  userId: number;
  employeeId: string;
  userName: string;
  department: string;
  candidateId: number;
  candidateOrderNo: number;
  candidateImageUrl: string;
  votedAt: string;
}

export interface AdminVoteResultsResponse {
  settings: VoteSettings;
  totalVotes: number;
  totalCandidates: number;
  candidates: VoteCandidateResult[];
  recentVotes: RecentVoteItem[];
  updatedAt: string;
}

export interface UpdateVoteSettingsPayload {
  title?: string;
  description?: string;
  isOpen?: boolean;
}
