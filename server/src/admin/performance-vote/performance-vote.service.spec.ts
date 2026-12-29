import { BadRequestException, ConflictException } from '@nestjs/common';

vi.mock('../../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

import type { PrismaService } from '../../prisma/prisma.service.js';
import { PerformanceVoteService } from '../../users/performance-vote/performance-vote.service.js';
import type { PerformanceTeamImageService } from './performance-team-image.service.js';
import { AdminPerformanceVoteService } from './performance-vote.service.js';

const FILE = {} as Express.Multer.File;

function setup({ isOpen = false, teamCount = 3 } = {}) {
  const prisma = {
    performance_vote_settings: {
      findUnique: vi.fn().mockResolvedValue({ is_open: isOpen }),
      upsert: vi.fn(),
    },
    performance_teams: {
      findMany: vi.fn().mockResolvedValue([
        { id: 1, team_no: 1, image_url: null },
        { id: 2, team_no: 2, image_url: null },
      ]),
      findUnique: vi
        .fn()
        .mockResolvedValue({ id: 1, team_no: 1, image_url: 'old.webp' }),
      count: vi.fn().mockResolvedValue(teamCount),
      create: vi.fn(),
      update: vi
        .fn()
        .mockResolvedValue({ id: 1, team_no: 1, image_url: 'new.webp' }),
      delete: vi.fn(),
    },
    performance_votes: {
      groupBy: vi.fn().mockResolvedValue([]),
    },
  };
  const images = {
    saveAsWebp: vi.fn().mockResolvedValue('new.webp'),
    deleteImageByUrl: vi.fn(),
  };
  const service = new AdminPerformanceVoteService(
    prisma as unknown as PrismaService,
    new PerformanceVoteService(prisma as unknown as PrismaService),
    images as unknown as PerformanceTeamImageService,
  );
  return { prisma, images, service };
}

describe('AdminPerformanceVoteService', () => {
  it('counts each topic separately and counts voters once', async () => {
    const { prisma, service } = setup();
    prisma.performance_votes.groupBy.mockResolvedValue([
      { team_id: 1, category: 'beauty', _count: { _all: 3 } },
      { team_id: 2, category: 'beauty', _count: { _all: 1 } },
      { team_id: 2, category: 'creative', _count: { _all: 4 } },
    ]);

    const results = await service.getResults();

    expect(results.totalVoters).toBe(4);
    expect(
      results.teams.map((t) => [t.teamNo, t.beautyVotes, t.creativeVotes]),
    ).toEqual([
      [1, 3, 0],
      [2, 1, 4],
    ]);
  });

  it('needs at least 2 teams to open voting', async () => {
    const { prisma, service } = setup({ teamCount: 1 });

    await expect(service.setOpen(true)).rejects.toThrow(BadRequestException);
    expect(prisma.performance_vote_settings.upsert).not.toHaveBeenCalled();
  });

  it('removes the new image when the team number is taken', async () => {
    const { prisma, images, service } = setup();
    prisma.performance_teams.create.mockRejectedValue({ code: 'P2002' });

    await expect(service.createTeam(1, FILE)).rejects.toThrow(
      ConflictException,
    );
    expect(images.deleteImageByUrl).toHaveBeenCalledWith('new.webp');
  });

  it('removes the old image only after a new one is saved', async () => {
    const { images, service } = setup();

    await service.updateTeam(1, 5);
    expect(images.deleteImageByUrl).not.toHaveBeenCalled();

    await service.updateTeam(1, undefined, FILE);
    expect(images.deleteImageByUrl).toHaveBeenCalledExactlyOnceWith('old.webp');
  });

  it('keeps a team that already has votes', async () => {
    const { prisma, images, service } = setup();
    prisma.performance_teams.delete.mockRejectedValue({ code: 'P2003' });

    await expect(service.deleteTeam(1)).rejects.toThrow(ConflictException);
    expect(images.deleteImageByUrl).not.toHaveBeenCalled();
  });

  it('keeps 2 teams while voting is open', async () => {
    const { prisma, service } = setup({ isOpen: true, teamCount: 2 });

    await expect(service.deleteTeam(1)).rejects.toThrow(ConflictException);
    expect(prisma.performance_teams.delete).not.toHaveBeenCalled();
  });
});
