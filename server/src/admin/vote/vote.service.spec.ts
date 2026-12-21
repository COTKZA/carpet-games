vi.mock('../../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

import type { PrismaService } from '../../prisma/prisma.service.js';
import { UsersVoteService } from '../../users/vote/vote.service.js';
import type { VoteImageService } from './vote-image.service.js';
import { AdminVoteService } from './vote.service.js';

function createMockPrisma() {
  return {
    vote_settings: {
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    vote_candidates: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    votes: {
      findMany: vi.fn(),
      groupBy: vi.fn(),
      deleteMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };
}

function createMockImageService() {
  return {
    saveAsWebp: vi.fn().mockResolvedValue('/api/uploads/votes/test.webp'),
    deleteImageByUrl: vi.fn().mockResolvedValue(undefined),
  };
}

describe('AdminVoteService', () => {
  it('computes auto orderNo, ranks, percentages, and totals in getAdminResults', async () => {
    const prisma = createMockPrisma();
    const imageService = createMockImageService();
    const now = new Date('2026-12-17T03:10:00.000Z');

    prisma.vote_settings.findUnique.mockResolvedValue({
      id: 1,
      title: 'ขวัญใจ',
      description: null,
      is_open: true,
      updated_at: now,
    });
    prisma.vote_candidates.findMany.mockResolvedValue([
      {
        id: 11,
        image_url: '/api/uploads/votes/a.webp',
        is_active: true,
        created_at: now,
      },
      {
        id: 22,
        image_url: '/api/uploads/votes/b.webp',
        is_active: true,
        created_at: now,
      },
      {
        id: 33,
        image_url: '/api/uploads/votes/c.webp',
        is_active: true,
        created_at: now,
      },
    ]);
    prisma.votes.groupBy.mockResolvedValue([
      { candidate_id: 22, _count: { _all: 3 } },
      { candidate_id: 11, _count: { _all: 1 } },
    ]);
    prisma.votes.findMany.mockResolvedValue([
      {
        id: 50,
        user_id: 5,
        candidate_id: 22,
        voted_at: now,
        user: {
          employee_id: '6750001',
          name: 'สมชาย',
          departments: { name: 'การตลาด' },
        },
        candidate: { image_url: '/api/uploads/votes/b.webp' },
      },
    ]);

    const usersVoteService = new UsersVoteService(
      prisma as unknown as PrismaService,
    );
    const service = new AdminVoteService(
      prisma as unknown as PrismaService,
      usersVoteService,
      imageService as unknown as VoteImageService,
    );

    const results = await service.getAdminResults();

    expect(results.totalVotes).toBe(4);
    expect(results.totalCandidates).toBe(3);
    expect(
      results.candidates.map((c) => [
        c.id,
        c.orderNo,
        c.rank,
        c.voteCount,
        c.percentage,
      ]),
    ).toEqual([
      [22, 2, 1, 3, 75],
      [11, 1, 2, 1, 25],
      [33, 3, 3, 0, 0],
    ]);
    expect(results.recentVotes).toHaveLength(1);
    expect(results.recentVotes[0].candidateOrderNo).toBe(2);
  });

  it('deletes all votes on resetVotes', async () => {
    const prisma = createMockPrisma();
    const imageService = createMockImageService();
    prisma.votes.deleteMany.mockResolvedValue({ count: 12 });

    const usersVoteService = new UsersVoteService(
      prisma as unknown as PrismaService,
    );
    const service = new AdminVoteService(
      prisma as unknown as PrismaService,
      usersVoteService,
      imageService as unknown as VoteImageService,
    );

    const res = await service.resetVotes();
    expect(res).toEqual({ reset: true, deletedCount: 12 });
  });
});
