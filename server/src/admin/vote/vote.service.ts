import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  UsersVoteService,
  type VoteCandidatePublicPayload,
  type VoteSettingsPayload,
} from '../../users/vote/vote.service.js';
import { VoteImageService } from './vote-image.service.js';

const RECENT_VOTES_LIMIT = 20;

export interface VoteCandidateResultPayload extends VoteCandidatePublicPayload {
  isActive: boolean;
  voteCount: number;
  percentage: number;
  rank: number;
  createdAt: string;
}

export interface RecentVotePayload {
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

export interface AdminVoteResultsPayload {
  settings: VoteSettingsPayload;
  totalVotes: number;
  totalCandidates: number;
  candidates: VoteCandidateResultPayload[];
  recentVotes: RecentVotePayload[];
  updatedAt: string;
}

export interface UpdateCandidateInput {
  isActive?: boolean;
}

export interface UpdateVoteSettingsInput {
  title?: string;
  description?: string;
  isOpen?: boolean;
}

function normalizeOptionalText(value?: string): string | null | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

@Injectable()
export class AdminVoteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersVoteService: UsersVoteService,
    private readonly voteImageService: VoteImageService,
  ) {}

  async updateSettings(
    input: UpdateVoteSettingsInput,
    adminUserId: number,
  ): Promise<VoteSettingsPayload> {
    await this.usersVoteService.getSettings();

    const trimmedTitle = input.title?.trim();
    if (
      input.title !== undefined &&
      (!trimmedTitle || trimmedTitle.length === 0)
    ) {
      throw new BadRequestException('กรุณาระบุชื่อหัวข้อการโหวต');
    }

    const updated = await this.prisma.vote_settings.update({
      where: { id: 1 },
      data: {
        ...(trimmedTitle !== undefined ? { title: trimmedTitle } : {}),
        ...(input.description !== undefined
          ? { description: normalizeOptionalText(input.description) }
          : {}),
        ...(input.isOpen !== undefined ? { is_open: input.isOpen } : {}),
        updated_by: adminUserId,
      },
    });

    return {
      title: updated.title,
      description: updated.description,
      isOpen: updated.is_open,
      updatedAt: updated.updated_at.toISOString(),
    };
  }

  async getAdminResults(): Promise<AdminVoteResultsPayload> {
    const [settings, candidates, voteCounts, recentVotes] = await Promise.all([
      this.usersVoteService.getSettings(),
      this.prisma.vote_candidates.findMany({
        where: { deleted_at: null },
        orderBy: { id: 'asc' },
        select: {
          id: true,
          image_url: true,
          is_active: true,
          created_at: true,
        },
      }),
      this.prisma.votes.groupBy({
        by: ['candidate_id'],
        _count: { _all: true },
      }),
      this.prisma.votes.findMany({
        orderBy: [{ voted_at: 'desc' }, { id: 'desc' }],
        take: RECENT_VOTES_LIMIT,
        select: {
          id: true,
          user_id: true,
          candidate_id: true,
          voted_at: true,
          user: {
            select: {
              employee_id: true,
              name: true,
              departments: { select: { name: true } },
            },
          },
          candidate: {
            select: { image_url: true },
          },
        },
      }),
    ]);

    const orderMap = new Map<number, number>();
    candidates.forEach((c, index) => {
      orderMap.set(c.id, index + 1);
    });

    const countMap = new Map<number, number>();
    let totalVotes = 0;
    for (const entry of voteCounts) {
      countMap.set(entry.candidate_id, entry._count._all);
      totalVotes += entry._count._all;
    }

    const sortedCandidates = candidates
      .map((c, index) => {
        const voteCount = countMap.get(c.id) ?? 0;
        const percentage =
          totalVotes > 0
            ? Math.round((voteCount / totalVotes) * 1000) / 10
            : 0;
        return {
          id: c.id,
          orderNo: index + 1,
          imageUrl: c.image_url,
          isActive: c.is_active,
          voteCount,
          percentage,
          rank: 0,
          createdAt: c.created_at.toISOString(),
        };
      })
      .sort((a, b) => {
        if (b.voteCount !== a.voteCount) return b.voteCount - a.voteCount;
        return a.orderNo - b.orderNo;
      });

    let currentRank = 0;
    let prevVotes: number | null = null;
    for (let i = 0; i < sortedCandidates.length; i += 1) {
      const item = sortedCandidates[i];
      if (prevVotes === null || item.voteCount !== prevVotes) {
        currentRank = i + 1;
        prevVotes = item.voteCount;
      }
      item.rank = currentRank;
    }

    return {
      settings,
      totalVotes,
      totalCandidates: sortedCandidates.length,
      candidates: sortedCandidates,
      recentVotes: recentVotes.map((row) => ({
        id: row.id,
        userId: row.user_id,
        employeeId: row.user.employee_id ?? '-',
        userName: row.user.name ?? 'ไม่ระบุชื่อ',
        department: row.user.departments?.name ?? 'ไม่ระบุแผนก',
        candidateId: row.candidate_id,
        candidateOrderNo: orderMap.get(row.candidate_id) ?? row.candidate_id,
        candidateImageUrl: row.candidate.image_url,
        votedAt: row.voted_at.toISOString(),
      })),
      updatedAt: new Date().toISOString(),
    };
  }

  async createCandidate(
    file: Express.Multer.File | undefined,
    adminUserId: number,
  ): Promise<VoteCandidatePublicPayload> {
    if (!file) {
      throw new BadRequestException('กรุณาอัปโหลดรูปภาพผู้เข้าโหวต');
    }

    const imageUrl = await this.voteImageService.saveAsWebp(file);

    try {
      const created = await this.prisma.vote_candidates.create({
        data: {
          image_url: imageUrl,
          created_by: adminUserId,
        },
        select: {
          id: true,
          image_url: true,
        },
      });

      const orderNo = await this.prisma.vote_candidates.count({
        where: { deleted_at: null, id: { lte: created.id } },
      });

      return {
        id: created.id,
        orderNo,
        imageUrl: created.image_url,
      };
    } catch (error) {
      await this.voteImageService.deleteImageByUrl(imageUrl);
      throw error;
    }
  }

  async updateCandidate(
    id: number,
    input: UpdateCandidateInput,
    file?: Express.Multer.File,
  ): Promise<VoteCandidatePublicPayload> {
    const existing = await this.prisma.vote_candidates.findFirst({
      where: { id, deleted_at: null },
      select: { id: true, image_url: true },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบข้อมูลผู้เข้าโหวตที่ต้องการแก้ไข');
    }

    let nextImageUrl: string | undefined;
    if (file) {
      nextImageUrl = await this.voteImageService.saveAsWebp(file);
    }

    try {
      const updated = await this.prisma.vote_candidates.update({
        where: { id },
        data: {
          ...(input.isActive !== undefined ? { is_active: input.isActive } : {}),
          ...(nextImageUrl !== undefined ? { image_url: nextImageUrl } : {}),
        },
        select: {
          id: true,
          image_url: true,
        },
      });

      if (nextImageUrl && existing.image_url !== nextImageUrl) {
        await this.voteImageService.deleteImageByUrl(existing.image_url);
      }

      const orderNo = await this.prisma.vote_candidates.count({
        where: { deleted_at: null, id: { lte: updated.id } },
      });

      return {
        id: updated.id,
        orderNo,
        imageUrl: updated.image_url,
      };
    } catch (error) {
      if (nextImageUrl) {
        await this.voteImageService.deleteImageByUrl(nextImageUrl);
      }
      throw error;
    }
  }

  async deleteCandidate(id: number): Promise<{ deleted: boolean; id: number }> {
    const existing = await this.prisma.vote_candidates.findFirst({
      where: { id, deleted_at: null },
      select: { id: true, image_url: true },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบข้อมูลผู้เข้าโหวตที่ต้องการลบ');
    }

    await this.prisma.$transaction([
      this.prisma.votes.deleteMany({ where: { candidate_id: id } }),
      this.prisma.vote_candidates.update({
        where: { id },
        data: {
          deleted_at: new Date(),
          is_active: false,
        },
      }),
    ]);

    await this.voteImageService.deleteImageByUrl(existing.image_url);

    return { deleted: true, id };
  }

  async resetVotes(): Promise<{ reset: boolean; deletedCount: number }> {
    const result = await this.prisma.votes.deleteMany({});
    return { reset: true, deletedCount: result.count };
  }
}
