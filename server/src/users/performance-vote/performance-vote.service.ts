import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

export interface PerformanceTeamPayload {
  id: number;
  teamNo: number;
  imageUrl: string | null;
}

export interface PerformancePublicStatePayload {
  isOpen: boolean;
  teams: PerformanceTeamPayload[];
}

export interface MyPerformanceVotePayload {
  beautyTeamId: number;
  creativeTeamId: number;
}

export interface PerformanceVoterStatePayload extends PerformancePublicStatePayload {
  myVote: MyPerformanceVotePayload | null;
}

export function hasPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === code
  );
}

@Injectable()
export class PerformanceVoteService {
  constructor(private readonly prisma: PrismaService) {}

  async isOpen(): Promise<boolean> {
    const settings = await this.prisma.performance_vote_settings.findUnique({
      where: { id: 1 },
      select: { is_open: true },
    });
    return settings?.is_open ?? false;
  }

  async getTeams(): Promise<PerformanceTeamPayload[]> {
    const teams = await this.prisma.performance_teams.findMany({
      orderBy: { team_no: 'asc' },
      select: { id: true, team_no: true, image_url: true },
    });
    return teams.map((team) => ({
      id: team.id,
      teamNo: team.team_no,
      imageUrl: team.image_url,
    }));
  }

  async getPublicState(): Promise<PerformancePublicStatePayload> {
    const [isOpen, teams] = await Promise.all([this.isOpen(), this.getTeams()]);
    return { isOpen, teams };
  }

  async getVoterState(
    voterToken: string,
  ): Promise<PerformanceVoterStatePayload> {
    const [state, votes] = await Promise.all([
      this.getPublicState(),
      this.prisma.performance_votes.findMany({
        where: { voter_token: voterToken },
        select: { category: true, team_id: true },
      }),
    ]);

    const beauty = votes.find((vote) => vote.category === 'beauty');
    const creative = votes.find((vote) => vote.category === 'creative');

    return {
      ...state,
      myVote:
        beauty && creative
          ? {
              beautyTeamId: beauty.team_id,
              creativeTeamId: creative.team_id,
            }
          : null,
    };
  }

  async submitVotes(
    voterToken: string,
    beautyTeamId: number,
    creativeTeamId: number,
  ): Promise<MyPerformanceVotePayload> {
    if (beautyTeamId === creativeTeamId) {
      throw new BadRequestException(
        'เลือกทีมเดียวกันทั้ง 2 หัวข้อไม่ได้ กรุณาเลือกทีมอื่นในหัวข้อสร้างสรรค์',
      );
    }

    const [isOpen, teamCount] = await Promise.all([
      this.isOpen(),
      this.prisma.performance_teams.count({
        where: { id: { in: [beautyTeamId, creativeTeamId] } },
      }),
    ]);

    if (!isOpen) {
      throw new ForbiddenException('ขณะนี้ยังไม่เปิดให้โหวตการแสดง');
    }
    if (teamCount !== 2) {
      throw new NotFoundException('ไม่พบทีมที่เลือก กรุณาเลือกใหม่อีกครั้ง');
    }

    try {
      // บันทึกในคำสั่งเดียว ถ้าหัวข้อใดผิดจะไม่บันทึกทั้งคู่
      await this.prisma.performance_votes.createMany({
        data: [
          {
            voter_token: voterToken,
            category: 'beauty',
            team_id: beautyTeamId,
          },
          {
            voter_token: voterToken,
            category: 'creative',
            team_id: creativeTeamId,
          },
        ],
      });
    } catch (error: unknown) {
      if (hasPrismaErrorCode(error, 'P2002')) {
        throw new ConflictException('เครื่องนี้โหวตไปแล้ว ไม่สามารถโหวตซ้ำได้');
      }
      if (hasPrismaErrorCode(error, 'P2003')) {
        throw new NotFoundException('ไม่พบทีมที่เลือก กรุณาเลือกใหม่อีกครั้ง');
      }
      throw error;
    }

    return { beautyTeamId, creativeTeamId };
  }
}
