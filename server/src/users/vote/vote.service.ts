import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

const DEFAULT_VOTE_TITLE = 'กิจกรรมโหวตขวัญใจ';
const DEFAULT_VOTE_DESCRIPTION =
  'เลือกผู้เข้าประกวดที่คุณชื่นชอบ (โหวตได้ 1 คนต่อ 1 สิทธิ์)';

export interface VoteSettingsPayload {
  title: string;
  description: string | null;
  isOpen: boolean;
  updatedAt: string;
}

export interface VoteCandidatePublicPayload {
  id: number;
  orderNo: number;
  imageUrl: string;
}

export interface MyVotePayload {
  candidateId: number;
  votedAt: string;
}

export interface UserVoteStatePayload {
  settings: VoteSettingsPayload;
  candidates: VoteCandidatePublicPayload[];
  myVote: MyVotePayload | null;
}

function isPrismaUniqueError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

@Injectable()
export class UsersVoteService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings(): Promise<VoteSettingsPayload> {
    let row = await this.prisma.vote_settings.findUnique({
      where: { id: 1 },
    });

    if (!row) {
      try {
        row = await this.prisma.vote_settings.create({
          data: {
            id: 1,
            title: DEFAULT_VOTE_TITLE,
            description: DEFAULT_VOTE_DESCRIPTION,
            is_open: false,
          },
        });
      } catch (error: unknown) {
        if (!isPrismaUniqueError(error)) {
          throw error;
        }
        row = await this.prisma.vote_settings.findUniqueOrThrow({
          where: { id: 1 },
        });
      }
    }

    return {
      title: row.title,
      description: row.description,
      isOpen: row.is_open,
      updatedAt: row.updated_at.toISOString(),
    };
  }

  async getPublicVoteState(userId: number): Promise<UserVoteStatePayload> {
    const [settings, candidates, existingVote] = await Promise.all([
      this.getSettings(),
      this.prisma.vote_candidates.findMany({
        where: { deleted_at: null, is_active: true },
        orderBy: { id: 'asc' },
        select: {
          id: true,
          image_url: true,
        },
      }),
      this.prisma.votes.findUnique({
        where: { user_id: userId },
        select: { candidate_id: true, voted_at: true },
      }),
    ]);

    return {
      settings,
      candidates: candidates.map((c, index) => ({
        id: c.id,
        orderNo: index + 1,
        imageUrl: c.image_url,
      })),
      myVote: existingVote
        ? {
            candidateId: existingVote.candidate_id,
            votedAt: existingVote.voted_at.toISOString(),
          }
        : null,
    };
  }

  async castVote(userId: number, candidateId: number): Promise<MyVotePayload> {
    if (!Number.isInteger(candidateId) || candidateId <= 0) {
      throw new BadRequestException('รหัสผู้เข้าโหวตไม่ถูกต้อง');
    }

    const [settings, candidate] = await Promise.all([
      this.getSettings(),
      this.prisma.vote_candidates.findFirst({
        where: { id: candidateId, deleted_at: null, is_active: true },
        select: { id: true },
      }),
    ]);

    if (!settings.isOpen) {
      throw new ForbiddenException('ขณะนี้ยังไม่เปิดให้ลงคะแนนโหวต');
    }

    if (!candidate) {
      throw new NotFoundException('ไม่พบผู้เข้าโหวตที่คุณเลือก');
    }

    try {
      const created = await this.prisma.votes.create({
        data: {
          user_id: userId,
          candidate_id: candidateId,
        },
        select: {
          candidate_id: true,
          voted_at: true,
        },
      });

      return {
        candidateId: created.candidate_id,
        votedAt: created.voted_at.toISOString(),
      };
    } catch (error: unknown) {
      if (isPrismaUniqueError(error)) {
        throw new ConflictException(
          'คุณได้ใช้สิทธิ์โหวตไปแล้ว ไม่สามารถโหวตซ้ำได้',
        );
      }
      throw error;
    }
  }
}
