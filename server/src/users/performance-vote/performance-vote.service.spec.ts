import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

vi.mock('../../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

import type { PrismaService } from '../../prisma/prisma.service.js';
import { PerformanceVoteService } from './performance-vote.service.js';

function setup({ isOpen = true, teamCount = 2 } = {}) {
  const prisma = {
    performance_vote_settings: {
      findUnique: vi.fn().mockResolvedValue({ is_open: isOpen }),
    },
    performance_teams: {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(teamCount),
    },
    performance_votes: {
      findMany: vi.fn().mockResolvedValue([]),
      createMany: vi.fn().mockResolvedValue({ count: 2 }),
    },
  };
  const service = new PerformanceVoteService(
    prisma as unknown as PrismaService,
  );
  return { prisma, service };
}

describe('PerformanceVoteService', () => {
  it('saves both topics in one statement', async () => {
    const { prisma, service } = setup();

    await expect(service.submitVotes('device-a', 1, 2)).resolves.toEqual({
      beautyTeamId: 1,
      creativeTeamId: 2,
    });
    expect(prisma.performance_votes.createMany).toHaveBeenCalledExactlyOnceWith(
      {
        data: [
          { voter_token: 'device-a', category: 'beauty', team_id: 1 },
          { voter_token: 'device-a', category: 'creative', team_id: 2 },
        ],
      },
    );
  });

  it('rejects the same team for both topics', async () => {
    const { prisma, service } = setup();

    await expect(service.submitVotes('device-a', 1, 1)).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.performance_votes.createMany).not.toHaveBeenCalled();
  });

  it('rejects votes while voting is closed', async () => {
    const { prisma, service } = setup({ isOpen: false });

    await expect(service.submitVotes('device-a', 1, 2)).rejects.toThrow(
      ForbiddenException,
    );
    expect(prisma.performance_votes.createMany).not.toHaveBeenCalled();
  });

  it('rejects a team that does not exist', async () => {
    const { service } = setup({ teamCount: 1 });

    await expect(service.submitVotes('device-a', 1, 99)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('reports a second vote from the same device as a conflict', async () => {
    const { prisma, service } = setup();
    prisma.performance_votes.createMany.mockRejectedValue({ code: 'P2002' });

    await expect(service.submitVotes('device-a', 1, 2)).rejects.toThrow(
      ConflictException,
    );
  });

  it('returns teams, open state and this device vote', async () => {
    const { prisma, service } = setup();
    prisma.performance_teams.findMany.mockResolvedValue([
      { id: 7, team_no: 1, image_url: null },
    ]);
    prisma.performance_votes.findMany.mockResolvedValue([
      { category: 'creative', team_id: 8 },
      { category: 'beauty', team_id: 7 },
    ]);

    await expect(service.getVoterState('device-a')).resolves.toEqual({
      isOpen: true,
      teams: [{ id: 7, teamNo: 1, imageUrl: null }],
      myVote: { beautyTeamId: 7, creativeTeamId: 8 },
    });
  });
});
