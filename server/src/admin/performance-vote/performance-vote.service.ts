import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  hasPrismaErrorCode,
  PerformanceVoteService,
  type PerformanceTeamPayload,
} from '../../users/performance-vote/performance-vote.service.js';
import { PerformanceTeamImageService } from './performance-team-image.service.js';

const MIN_TEAMS_TO_OPEN = 2;

export interface PerformanceTeamResultPayload extends PerformanceTeamPayload {
  beautyVotes: number;
  creativeVotes: number;
}

export interface PerformanceResultsPayload {
  isOpen: boolean;
  totalVoters: number;
  teams: PerformanceTeamResultPayload[];
  updatedAt: string;
}

@Injectable()
export class AdminPerformanceVoteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly performanceVoteService: PerformanceVoteService,
    private readonly teamImageService: PerformanceTeamImageService,
  ) {}

  async getResults(): Promise<PerformanceResultsPayload> {
    const [state, voteCounts] = await Promise.all([
      this.performanceVoteService.getPublicState(),
      this.prisma.performance_votes.groupBy({
        by: ['team_id', 'category'],
        _count: { _all: true },
      }),
    ]);

    const countOf = (teamId: number, category: 'beauty' | 'creative') =>
      voteCounts.find(
        (entry) => entry.team_id === teamId && entry.category === category,
      )?._count._all ?? 0;

    const teams = state.teams.map((team) => ({
      ...team,
      beautyVotes: countOf(team.id, 'beauty'),
      creativeVotes: countOf(team.id, 'creative'),
    }));

    return {
      isOpen: state.isOpen,
      // ทุกคนโหวตครบทั้ง 2 หัวข้อ จำนวนคนจึงเท่ากับคะแนนรวมของหัวข้อเดียว
      totalVoters: teams.reduce((sum, team) => sum + team.beautyVotes, 0),
      teams,
      updatedAt: new Date().toISOString(),
    };
  }

  async setOpen(isOpen: boolean): Promise<{ isOpen: boolean }> {
    if (
      isOpen &&
      (await this.prisma.performance_teams.count()) < MIN_TEAMS_TO_OPEN
    ) {
      throw new BadRequestException(
        `ต้องมีอย่างน้อย ${MIN_TEAMS_TO_OPEN} ทีมจึงจะเปิดโหวตได้`,
      );
    }

    await this.prisma.performance_vote_settings.upsert({
      where: { id: 1 },
      create: { id: 1, is_open: isOpen },
      update: { is_open: isOpen },
    });
    return { isOpen };
  }

  async createTeam(
    teamNo: number,
    file?: Express.Multer.File,
  ): Promise<PerformanceTeamPayload> {
    const imageUrl = file ? await this.teamImageService.saveAsWebp(file) : null;

    try {
      const team = await this.prisma.performance_teams.create({
        data: { team_no: teamNo, image_url: imageUrl },
      });
      return { id: team.id, teamNo: team.team_no, imageUrl: team.image_url };
    } catch (error: unknown) {
      await this.teamImageService.deleteImageByUrl(imageUrl);
      throw this.toTeamNoError(error, teamNo);
    }
  }

  async updateTeam(
    id: number,
    teamNo: number | undefined,
    file?: Express.Multer.File,
  ): Promise<PerformanceTeamPayload> {
    const existing = await this.findTeam(id);
    const newImageUrl = file
      ? await this.teamImageService.saveAsWebp(file)
      : null;

    try {
      const team = await this.prisma.performance_teams.update({
        where: { id },
        data: {
          ...(teamNo !== undefined ? { team_no: teamNo } : {}),
          ...(newImageUrl ? { image_url: newImageUrl } : {}),
        },
      });
      if (newImageUrl) {
        await this.teamImageService.deleteImageByUrl(existing.image_url);
      }
      return { id: team.id, teamNo: team.team_no, imageUrl: team.image_url };
    } catch (error: unknown) {
      await this.teamImageService.deleteImageByUrl(newImageUrl);
      throw this.toTeamNoError(error, teamNo);
    }
  }

  async deleteTeam(id: number): Promise<{ id: number }> {
    const existing = await this.findTeam(id);
    const [isOpen, teamCount] = await Promise.all([
      this.performanceVoteService.isOpen(),
      this.prisma.performance_teams.count(),
    ]);
    if (isOpen && teamCount <= MIN_TEAMS_TO_OPEN) {
      throw new ConflictException(
        `ระหว่างเปิดโหวตต้องมีอย่างน้อย ${MIN_TEAMS_TO_OPEN} ทีม กรุณาปิดโหวตก่อนลบ`,
      );
    }

    try {
      await this.prisma.performance_teams.delete({ where: { id } });
    } catch (error: unknown) {
      if (hasPrismaErrorCode(error, 'P2003')) {
        throw new ConflictException(
          `ทีมที่ ${existing.team_no} มีคะแนนแล้ว กรุณาล้างคะแนนก่อนลบ`,
        );
      }
      throw error;
    }
    await this.teamImageService.deleteImageByUrl(existing.image_url);
    return { id };
  }

  async resetVotes(): Promise<{ deletedVoters: number }> {
    const { count } = await this.prisma.performance_votes.deleteMany({});
    return { deletedVoters: count / 2 };
  }

  private async findTeam(id: number) {
    const team = await this.prisma.performance_teams.findUnique({
      where: { id },
    });
    if (!team) {
      throw new NotFoundException('ไม่พบทีมที่ต้องการ');
    }
    return team;
  }

  private toTeamNoError(error: unknown, teamNo: number | undefined): unknown {
    return hasPrismaErrorCode(error, 'P2002')
      ? new ConflictException(`มีทีมหมายเลข ${teamNo} อยู่แล้ว`)
      : error;
  }
}
