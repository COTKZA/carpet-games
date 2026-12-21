import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

vi.mock('../../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

import type { PrismaService } from '../../prisma/prisma.service.js';
import { UsersVoteService } from './vote.service.js';

function createMockPrisma() {
  return {
    vote_settings: {
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      create: vi.fn(),
    },
    vote_candidates: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    votes: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };
}

describe('UsersVoteService', () => {
  it('hides vote counts and auto-numbers candidates in getPublicVoteState', async () => {
    const prisma = createMockPrisma();
    const now = new Date('2026-12-17T03:00:00.000Z');

    prisma.vote_settings.findUnique.mockResolvedValue({
      id: 1,
      title: 'ขวัญใจประจำปี',
      description: 'เลือก 1 คน',
      is_open: true,
      updated_at: now,
    });
    prisma.vote_candidates.findMany.mockResolvedValue([
      { id: 10, image_url: '/api/uploads/votes/a.webp' },
      { id: 15, image_url: '/api/uploads/votes/b.webp' },
    ]);
    prisma.votes.findUnique.mockResolvedValue({
      candidate_id: 10,
      voted_at: now,
    });

    const service = new UsersVoteService(prisma as unknown as PrismaService);
    const state = await service.getPublicVoteState(7);

    expect(state.settings.isOpen).toBe(true);
    expect(state.myVote).toEqual({
      candidateId: 10,
      votedAt: now.toISOString(),
    });
    expect(state.candidates).toEqual([
      { id: 10, orderNo: 1, imageUrl: '/api/uploads/votes/a.webp' },
      { id: 15, orderNo: 2, imageUrl: '/api/uploads/votes/b.webp' },
    ]);
    expect('voteCount' in state.candidates[0]).toBe(false);
  });

  it('allows a user to cast 1 vote when voting is open', async () => {
    const prisma = createMockPrisma();
    const now = new Date('2026-12-17T03:05:00.000Z');

    prisma.vote_settings.findUnique.mockResolvedValue({
      id: 1,
      title: 'ขวัญใจ',
      description: null,
      is_open: true,
      updated_at: now,
    });
    prisma.vote_candidates.findFirst.mockResolvedValue({ id: 2 });
    prisma.votes.create.mockResolvedValue({
      candidate_id: 2,
      voted_at: now,
    });

    const service = new UsersVoteService(prisma as unknown as PrismaService);
    const result = await service.castVote(99, 2);

    expect(result).toEqual({
      candidateId: 2,
      votedAt: now.toISOString(),
    });
  });

  it('rejects duplicate vote with ConflictException on P2002', async () => {
    const prisma = createMockPrisma();
    const now = new Date();

    prisma.vote_settings.findUnique.mockResolvedValue({
      id: 1,
      title: 'ขวัญใจ',
      description: null,
      is_open: true,
      updated_at: now,
    });
    prisma.vote_candidates.findFirst.mockResolvedValue({ id: 2 });
    prisma.votes.create.mockRejectedValue({ code: 'P2002' });

    const service = new UsersVoteService(prisma as unknown as PrismaService);

    await expect(service.castVote(99, 2)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('rejects voting when voting is closed', async () => {
    const prisma = createMockPrisma();
    const now = new Date();

    prisma.vote_settings.findUnique.mockResolvedValue({
      id: 1,
      title: 'ขวัญใจ',
      description: null,
      is_open: false,
      updated_at: now,
    });
    prisma.vote_candidates.findFirst.mockResolvedValue({ id: 2 });

    const service = new UsersVoteService(prisma as unknown as PrismaService);

    await expect(service.castVote(99, 2)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('rejects voting for non-existent candidate', async () => {
    const prisma = createMockPrisma();
    const now = new Date();

    prisma.vote_settings.findUnique.mockResolvedValue({
      id: 1,
      title: 'ขวัญใจ',
      description: null,
      is_open: true,
      updated_at: now,
    });
    prisma.vote_candidates.findFirst.mockResolvedValue(null);

    const service = new UsersVoteService(prisma as unknown as PrismaService);

    await expect(service.castVote(99, 404)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('recovers gracefully when concurrent getSettings calls hit P2002', async () => {
    const prisma = createMockPrisma();
    const now = new Date('2026-12-17T03:56:00.000Z');

    prisma.vote_settings.findUnique.mockResolvedValue(null);
    prisma.vote_settings.create.mockRejectedValue({ code: 'P2002' });
    prisma.vote_settings.findUniqueOrThrow.mockResolvedValue({
      id: 1,
      title: 'กิจกรรมโหวตขวัญใจ',
      description: null,
      is_open: false,
      updated_at: now,
    });

    const service = new UsersVoteService(prisma as unknown as PrismaService);
    const settings = await service.getSettings();

    expect(settings).toEqual({
      title: 'กิจกรรมโหวตขวัญใจ',
      description: null,
      isOpen: false,
      updatedAt: now.toISOString(),
    });
  });
});
