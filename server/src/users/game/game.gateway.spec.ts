import { afterEach, describe, expect, it, vi } from 'vitest';
import type { JwtService } from '@nestjs/jwt';
import type { Server, Socket } from 'socket.io';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { GameGateway } from './game.gateway.js';
import type { GameService, LobbyPayload } from './game.service.js';

function createLobbyPayload(code: string, playerCount: number): LobbyPayload {
  return {
    room: {
      id: 1,
      code,
      title: 'Test Room',
      quizSet: 'Quiz 1',
      rounds: 3,
      timePerQuestion: 20,
      estimatedMinutes: 1,
      maxPlayers: null,
      status: 'open',
      isLocked: false,
      currentQuestionIndex: 0,
    },
    playerCount,
    players: [],
  };
}

describe('GameGateway', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('authenticates socket in afterInit middleware and caches user lookup', async () => {
    const verifyAsync = vi.fn().mockResolvedValue({
      sub: 7,
      employee_id: 'EMP007',
      role: 'user',
    });
    const findUnique = vi.fn().mockResolvedValue({
      id: 7,
      employee_id: 'EMP007',
      name: 'เจมส์',
      role: 'user',
      departments: { name: 'IT' },
    });

    const gateway = new GameGateway(
      {
        normalizeCode: (c: string) => c.trim().toUpperCase(),
      } as unknown as GameService,
      { verifyAsync } as unknown as JwtService,
      { users: { findUnique } } as unknown as PrismaService,
    );

    let registeredMiddleware:
      ((socket: Socket, next: (err?: Error) => void) => void) | null = null;
    const mockServer = {
      use: vi.fn(
        (fn: (socket: Socket, next: (err?: Error) => void) => void) => {
          registeredMiddleware = fn;
        },
      ),
    } as unknown as Server;

    gateway.afterInit(mockServer);
    expect(registeredMiddleware).not.toBeNull();

    const makeSocket = (cookie?: string) =>
      ({
        id: 'sock-1',
        handshake: { headers: { cookie } },
        data: {},
      }) as unknown as Socket;

    // 1) Missing cookie rejects
    const noCookieErr = await new Promise<Error | undefined>((resolve) => {
      registeredMiddleware!(makeSocket(undefined), (err) => resolve(err));
    });
    expect(noCookieErr).toBeInstanceOf(Error);
    expect(noCookieErr?.message).toContain('เข้าสู่ระบบ');

    // 2) First valid socket hits DB and attaches user
    const sock1 = makeSocket('access_token=valid-jwt');
    const err1 = await new Promise<Error | undefined>((resolve) => {
      registeredMiddleware!(sock1, (err) => resolve(err));
    });
    expect(err1).toBeUndefined();
    expect((sock1.data as { user?: { id: number } }).user?.id).toBe(7);
    expect(findUnique).toHaveBeenCalledTimes(1);

    // 3) Second socket for same user hits in-memory cache (no extra DB query)
    const sock2 = makeSocket('access_token=valid-jwt');
    const err2 = await new Promise<Error | undefined>((resolve) => {
      registeredMiddleware!(sock2, (err) => resolve(err));
    });
    expect(err2).toBeUndefined();
    expect((sock2.data as { user?: { id: number } }).user?.id).toBe(7);
    expect(findUnique).toHaveBeenCalledTimes(1);

    gateway.onModuleDestroy();
  });

  it('batches lobby:updated broadcasts while sending immediately to joining client', async () => {
    vi.useFakeTimers();

    const roomEmit = vi.fn();
    const roomsListEmit = vi.fn();
    const mockServer = {
      to: vi.fn((channel: string) => ({
        emit: channel === 'rooms:list' ? roomsListEmit : roomEmit,
      })),
    } as unknown as Server;

    const joinRoom = vi
      .fn()
      .mockResolvedValueOnce(createLobbyPayload('RM-101', 1))
      .mockResolvedValueOnce(createLobbyPayload('RM-101', 2));

    const gateway = new GameGateway(
      {
        normalizeCode: (c: string) => c.trim().toUpperCase(),
        joinRoom,
      } as unknown as GameService,
      {} as unknown as JwtService,
      {} as unknown as PrismaService,
    );
    gateway.server = mockServer;

    const makeClient = (id: number) => {
      const emit = vi.fn();
      const client = {
        id: `s-${id}`,
        data: {
          user: {
            id,
            employee_id: `LOAD00${id}`,
            name: `Bot ${id}`,
            department: 'IT',
            role: 'user',
          },
        },
        join: vi.fn().mockResolvedValue(undefined),
        leave: vi.fn().mockResolvedValue(undefined),
        emit,
      } as unknown as Parameters<GameGateway['handleJoinRoom']>[0];
      return { client, emit };
    };

    const { client: c1, emit: c1Emit } = makeClient(1);
    const { client: c2, emit: c2Emit } = makeClient(2);

    await gateway.handleJoinRoom(c1, { code: 'RM-101' });
    await gateway.handleJoinRoom(c2, { code: 'RM-101' });

    // Both clients got immediate unicast lobby:updated
    expect(c1Emit).toHaveBeenCalledWith(
      'lobby:updated',
      expect.objectContaining({ playerCount: 1 }),
    );
    expect(c2Emit).toHaveBeenCalledWith(
      'lobby:updated',
      expect.objectContaining({ playerCount: 2 }),
    );
    // Room-wide broadcast has NOT fired yet
    expect(roomEmit).not.toHaveBeenCalled();

    // After throttle window, room-wide lobby:updated fires ONCE with latest payload
    vi.advanceTimersByTime(1000);
    expect(roomEmit).toHaveBeenCalledTimes(1);
    expect(roomEmit).toHaveBeenCalledWith(
      'lobby:updated',
      expect.objectContaining({ playerCount: 2 }),
    );

    gateway.onModuleDestroy();
  });

  it('throttles game:answers_count and emits game:finished with result payload', async () => {
    vi.useFakeTimers();

    const roomEmit = vi.fn();
    const mockServer = {
      to: vi.fn(() => ({ emit: roomEmit })),
    } as unknown as Server;

    const submitAnswer = vi
      .fn()
      .mockResolvedValueOnce({
        ack: { questionId: 99, choiceId: 1001 },
        answersCount: 1,
        totalPlayers: 10,
        allAnswered: false,
      })
      .mockResolvedValueOnce({
        ack: { questionId: 99, choiceId: 1002 },
        answersCount: 2,
        totalPlayers: 10,
        allAnswered: false,
      });

    const finishedResult = {
      room: {
        id: 1,
        code: 'RM-101',
        title: 'Test Room',
        status: 'finished' as const,
        totalQuestions: 3,
        finishedAt: '2026-12-08T10:00:00.000Z',
      },
      podium: [],
      totalPlayers: 10,
    };

    const advanceToNextQuestion = vi.fn().mockResolvedValue({
      finished: true,
      code: 'RM-101',
      result: finishedResult,
    });

    const gateway = new GameGateway(
      {
        normalizeCode: (c: string) => c.trim().toUpperCase(),
        submitAnswer,
        advanceToNextQuestion,
      } as unknown as GameService,
      {} as unknown as JwtService,
      {} as unknown as PrismaService,
    );
    gateway.server = mockServer;

    // Put room in question phase via internal map for test
    (gateway as unknown as { roomPhases: Map<string, string> }).roomPhases.set(
      'RM-101',
      'question',
    );

    const playerClient = {
      id: 'p-1',
      data: {
        user: {
          id: 10,
          employee_id: 'LOAD010',
          name: 'Bot 10',
          department: 'IT',
          role: 'user',
        },
      },
      emit: vi.fn(),
    } as unknown as Parameters<GameGateway['handleSubmitAnswer']>[0];

    await gateway.handleSubmitAnswer(playerClient, {
      code: 'RM-101',
      questionId: 99,
      choiceId: 1001,
    });
    await gateway.handleSubmitAnswer(playerClient, {
      code: 'RM-101',
      questionId: 99,
      choiceId: 1002,
    });

    expect(roomEmit).not.toHaveBeenCalled();
    vi.advanceTimersByTime(300);
    expect(roomEmit).toHaveBeenCalledTimes(1);
    expect(roomEmit).toHaveBeenCalledWith('game:answers_count', {
      questionId: 99,
      answersCount: 2,
      totalPlayers: 10,
    });

    // Admin finishes game -> game:finished includes result
    const adminClient = {
      id: 'admin-1',
      data: {
        user: {
          id: 1,
          employee_id: 'ADMIN',
          name: 'Admin',
          department: 'IT',
          role: 'admin',
        },
      },
      emit: vi.fn(),
    } as unknown as Parameters<GameGateway['handleNextQuestion']>[0];

    await gateway.handleNextQuestion(adminClient, { code: 'RM-101' });
    expect(roomEmit).toHaveBeenCalledWith('game:finished', {
      code: 'RM-101',
      result: finishedResult,
    });

    gateway.onModuleDestroy();
  });

  it('reveals the answer for 5s when nothing is spoken, then shows the scoreboard for 5s and auto-advances', async () => {
    vi.useFakeTimers();

    const roomEmit = vi.fn();
    const mockServer = {
      to: vi.fn(() => ({ emit: roomEmit })),
    } as unknown as Server;

    const submitAnswer = vi.fn().mockResolvedValue({
      ack: { questionId: 99, choiceId: 1001 },
      answersCount: 1,
      totalPlayers: 1,
      allAnswered: true,
    });

    const finishQuestion = vi.fn().mockResolvedValue({
      code: 'RM-101',
      roomTitle: 'Test Room',
      questionId: 99,
      questionNumber: 1,
      totalQuestions: 2,
      correctChoiceId: 1001,
      choiceStats: [{ choiceId: 1001, count: 1 }],
      correctCount: 1,
      correctPlayers: [],
      playerResults: [],
      totalPlayers: 1,
      leaderboard: [],
      hasNextQuestion: true,
    });

    const nextQuestionPayload = {
      code: 'RM-101',
      roomTitle: 'Test Room',
      questionIndex: 1,
      questionNumber: 2,
      totalQuestions: 2,
      question: {
        id: 100,
        text: 'Question 2',
        imageUrl: null,
        timeLimitSec: 20,
        choices: [],
      },
      questionStartedAt: new Date().toISOString(),
      serverNow: new Date().toISOString(),
      answersCount: 0,
      totalPlayers: 1,
    };

    const advanceToNextQuestion = vi.fn().mockResolvedValue({
      finished: false,
      questionPayload: nextQuestionPayload,
    });

    const gateway = new GameGateway(
      {
        normalizeCode: (c: string) => c.trim().toUpperCase(),
        submitAnswer,
        finishQuestion,
        advanceToNextQuestion,
      } as unknown as GameService,
      {} as unknown as JwtService,
      {} as unknown as PrismaService,
    );
    gateway.server = mockServer;

    (gateway as unknown as { roomPhases: Map<string, string> }).roomPhases.set(
      'RM-101',
      'question',
    );

    const playerClient = {
      id: 'p-1',
      data: {
        user: {
          id: 10,
          employee_id: 'LOAD010',
          name: 'Bot 10',
          department: 'IT',
          role: 'user',
        },
      },
      emit: vi.fn(),
    } as unknown as Parameters<GameGateway['handleSubmitAnswer']>[0];

    await gateway.handleSubmitAnswer(playerClient, {
      code: 'RM-101',
      questionId: 99,
      choiceId: 1001,
    });

    // The correct answer is revealed first, without per-player results
    expect(roomEmit).toHaveBeenCalledWith(
      'game:question_ended',
      expect.objectContaining({
        questionId: 99,
        correctChoiceId: 1001,
        playerResults: [],
        leaderboard: [],
      }),
    );
    await vi.advanceTimersByTimeAsync(4999);
    expect(roomEmit).not.toHaveBeenCalledWith(
      'game:scoreboard',
      expect.anything(),
    );

    await vi.advanceTimersByTimeAsync(1);
    expect(roomEmit).toHaveBeenCalledWith(
      'game:scoreboard',
      expect.objectContaining({
        code: 'RM-101',
        questionNumber: 1,
        countdownSec: 5,
        autoAdvanceAt: expect.any(String),
        serverNow: expect.any(String),
      }),
    );
    expect(advanceToNextQuestion).not.toHaveBeenCalled();

    // After 5 seconds, auto-advances to next question
    await vi.advanceTimersByTimeAsync(5000);
    expect(advanceToNextQuestion).toHaveBeenCalledTimes(1);
    expect(roomEmit).toHaveBeenCalledWith('game:question', nextQuestionPayload);

    gateway.onModuleDestroy();
  });

  it('lets admin skip the reveal and the scoreboard countdown without double advancing', async () => {
    vi.useFakeTimers();

    const roomEmit = vi.fn();
    const mockServer = {
      to: vi.fn(() => ({ emit: roomEmit })),
    } as unknown as Server;

    const finishQuestion = vi.fn().mockResolvedValue({
      code: 'RM-101',
      roomTitle: 'Test Room',
      questionId: 99,
      questionNumber: 1,
      totalQuestions: 2,
      correctChoiceId: 1001,
      choiceStats: [],
      correctCount: 0,
      correctPlayers: [],
      playerResults: [],
      totalPlayers: 1,
      leaderboard: [],
      hasNextQuestion: true,
    });

    const nextQuestionPayload = {
      code: 'RM-101',
      roomTitle: 'Test Room',
      questionIndex: 1,
      questionNumber: 2,
      totalQuestions: 2,
      question: {
        id: 100,
        text: 'Question 2',
        imageUrl: null,
        timeLimitSec: 20,
        choices: [],
      },
      questionStartedAt: new Date().toISOString(),
      serverNow: new Date().toISOString(),
      answersCount: 0,
      totalPlayers: 1,
    };

    const advanceToNextQuestion = vi.fn().mockResolvedValue({
      finished: false,
      questionPayload: nextQuestionPayload,
    });

    const gateway = new GameGateway(
      {
        normalizeCode: (c: string) => c.trim().toUpperCase(),
        finishQuestion,
        advanceToNextQuestion,
      } as unknown as GameService,
      {} as unknown as JwtService,
      {} as unknown as PrismaService,
    );
    gateway.server = mockServer;

    (gateway as unknown as { roomPhases: Map<string, string> }).roomPhases.set(
      'RM-101',
      'question',
    );

    const adminClient = {
      id: 'admin-1',
      data: {
        user: {
          id: 1,
          employee_id: 'ADMIN',
          name: 'Admin',
          department: 'IT',
          role: 'admin',
        },
      },
      emit: vi.fn(),
    } as unknown as Parameters<GameGateway['handleSkipQuestion']>[0];

    // Admin skips question -> reveal, skips again -> scoreboard right away
    await gateway.handleSkipQuestion(adminClient, { code: 'RM-101' });
    expect(roomEmit).toHaveBeenCalledWith(
      'game:question_ended',
      expect.objectContaining({ correctChoiceId: 1001 }),
    );
    await gateway.handleSkipQuestion(adminClient, { code: 'RM-101' });
    expect(finishQuestion).toHaveBeenCalledTimes(1);
    expect(roomEmit).toHaveBeenCalledWith(
      'game:scoreboard',
      expect.objectContaining({ countdownSec: 5 }),
    );

    // 1 second into countdown, admin clicks Skip on scoreboard
    await vi.advanceTimersByTimeAsync(1000);
    await gateway.handleNextQuestion(adminClient, { code: 'RM-101' });
    expect(advanceToNextQuestion).toHaveBeenCalledTimes(1);
    expect(roomEmit).toHaveBeenCalledWith('game:question', nextQuestionPayload);

    // Neither the reveal timer nor the scoreboard timer may advance again
    await vi.advanceTimersByTimeAsync(10_000);
    expect(advanceToNextQuestion).toHaveBeenCalledTimes(1);

    gateway.onModuleDestroy();
  });

  describe('game:answer_speech', () => {
    const startReveal = async () => {
      vi.useFakeTimers();
      const roomEmit = vi.fn();
      const gateway = new GameGateway(
        {
          normalizeCode: (c: string) => c.trim().toUpperCase(),
          finishQuestion: vi.fn().mockResolvedValue({
            code: 'RM-101',
            questionId: 99,
            questionNumber: 1,
            correctChoiceId: 1001,
            leaderboard: [],
            hasNextQuestion: true,
          }),
        } as unknown as GameService,
        {} as unknown as JwtService,
        {} as unknown as PrismaService,
      );
      gateway.server = {
        to: vi.fn(() => ({ emit: roomEmit })),
      } as unknown as Server;
      (
        gateway as unknown as { roomPhases: Map<string, string> }
      ).roomPhases.set('RM-101', 'question');
      const buildClient = (role: 'admin' | 'user') =>
        ({
          id: `${role}-1`,
          data: { user: { id: 1, role } },
          emit: vi.fn(),
        }) as unknown as Parameters<GameGateway['handleAnswerSpeech']>[0];
      const isScoreboardShown = () =>
        roomEmit.mock.calls.some(([event]) => event === 'game:scoreboard');
      const speech = (
        role: 'admin' | 'user',
        status: 'started' | 'ended',
        questionId = 99,
      ) =>
        gateway.handleAnswerSpeech(buildClient(role), {
          code: 'RM-101',
          questionId,
          status,
        });

      await gateway.handleSkipQuestion(buildClient('admin'), {
        code: 'RM-101',
      });
      return { gateway, isScoreboardShown, speech };
    };

    it('waits for the speech to end, then 5 more seconds', async () => {
      const { gateway, isScoreboardShown, speech } = await startReveal();

      speech('admin', 'started');
      await vi.advanceTimersByTimeAsync(12_000);
      expect(isScoreboardShown()).toBe(false);

      speech('admin', 'ended');
      await vi.advanceTimersByTimeAsync(4999);
      expect(isScoreboardShown()).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(isScoreboardShown()).toBe(true);
      gateway.onModuleDestroy();
    });

    it('moves on after 30s when the end of the speech is never reported', async () => {
      const { gateway, isScoreboardShown, speech } = await startReveal();

      speech('admin', 'started');
      await vi.advanceTimersByTimeAsync(29_999);
      expect(isScoreboardShown()).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(isScoreboardShown()).toBe(true);
      gateway.onModuleDestroy();
    });

    it('ignores players and reports about another question', async () => {
      const { gateway, isScoreboardShown, speech } = await startReveal();

      speech('user', 'started');
      speech('admin', 'started', 98);
      await vi.advanceTimersByTimeAsync(5000);
      expect(isScoreboardShown()).toBe(true);
      gateway.onModuleDestroy();
    });
  });

  describe('game:end', () => {
    const endedGame = {
      code: 'RM-101',
      result: { podium: [], totalPlayers: 1 },
      scoreboard: { code: 'RM-101', leaderboard: [], hasNextQuestion: false },
    };

    const setup = (gameService: Record<string, unknown>) => {
      const roomEmit = vi.fn();
      const gateway = new GameGateway(
        {
          normalizeCode: (c: string) => c.trim().toUpperCase(),
          ...gameService,
        } as unknown as GameService,
        {} as unknown as JwtService,
        {} as unknown as PrismaService,
      );
      gateway.server = {
        to: vi.fn(() => ({ emit: roomEmit })),
      } as unknown as Server;
      const internals = gateway as unknown as {
        roomPhases: Map<string, string>;
        scheduleQuestionTimer: (c: string, id: number, sec: number) => void;
      };
      internals.roomPhases.set('RM-101', 'question');
      internals.scheduleQuestionTimer('RM-101', 99, 20);

      const buildClient = (role: 'admin' | 'user') =>
        ({
          id: `${role}-1`,
          data: { user: { id: 1, role } },
          emit: vi.fn(),
        }) as unknown as Parameters<GameGateway['handleEndGame']>[0];

      return { gateway, roomEmit, internals, buildClient };
    };

    it('finishes the room for everyone and stops the question timer', async () => {
      vi.useFakeTimers();
      const finishQuestion = vi.fn();
      const { gateway, roomEmit, buildClient } = setup({
        endGame: vi.fn().mockResolvedValue(endedGame),
        finishQuestion,
      });

      await gateway.handleEndGame(buildClient('admin'), { code: 'rm-101' });

      expect(roomEmit).toHaveBeenCalledWith('game:finished', endedGame);
      await vi.advanceTimersByTimeAsync(30_000);
      expect(finishQuestion).not.toHaveBeenCalled();
      gateway.onModuleDestroy();
    });

    it('sends the top 50 to everyone and each player their own rank', async () => {
      const leaderboard = Array.from({ length: 60 }, (_, i) => ({
        userId: i + 1,
        rank: i + 1,
      }));
      const { gateway, roomEmit, buildClient } = setup({
        endGame: vi.fn().mockResolvedValue({
          ...endedGame,
          scoreboard: {
            code: 'RM-101',
            questionNumber: 2,
            totalPlayers: 60,
            leaderboard,
          },
        }),
      });
      const socketOf = (id: number) => ({
        data: { user: { id } },
        emit: vi.fn(),
      });
      const [last, outsider] = [socketOf(60), socketOf(999)];
      Object.assign(gateway.server, {
        in: () => ({ fetchSockets: () => Promise.resolve([last, outsider]) }),
      });

      await gateway.handleEndGame(buildClient('admin'), { code: 'RM-101' });

      const [, payload] = roomEmit.mock.calls.find(
        ([event]) => event === 'game:finished',
      )!;
      expect(payload.scoreboard.leaderboard).toHaveLength(50);
      expect(payload.scoreboard.totalPlayers).toBe(60);
      expect(last.emit).toHaveBeenCalledWith('game:my_rank', {
        code: 'RM-101',
        questionNumber: 2,
        entry: leaderboard[59],
      });
      expect(outsider.emit).toHaveBeenCalledWith(
        'game:my_rank',
        expect.objectContaining({ entry: null }),
      );
      gateway.onModuleDestroy();
    });

    it('rejects players', async () => {
      const endGame = vi.fn();
      const { gateway, buildClient } = setup({ endGame });
      const client = buildClient('user');

      await gateway.handleEndGame(client, { code: 'RM-101' });

      expect(endGame).not.toHaveBeenCalled();
      expect(client.emit).toHaveBeenCalledWith('room:error', {
        message: 'เฉพาะผู้ดูแลระบบเท่านั้นที่จบเกมได้',
      });
      gateway.onModuleDestroy();
    });

    it('keeps the game running when ending fails', async () => {
      vi.useFakeTimers();
      const finishQuestion = vi.fn().mockResolvedValue(null);
      const { gateway, roomEmit, buildClient } = setup({
        endGame: vi.fn().mockRejectedValue(new Error('db down')),
        finishQuestion,
      });
      const client = buildClient('admin');

      await gateway.handleEndGame(client, { code: 'RM-101' });

      expect(client.emit).toHaveBeenCalledWith('room:error', {
        message: 'db down',
      });
      expect(roomEmit).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(20_000);
      expect(finishQuestion).toHaveBeenCalledTimes(1);
      gateway.onModuleDestroy();
    });

    it('does not send a scoreboard after the game was ended mid-calculation', async () => {
      let resolveQuestion: (value: unknown) => void = () => {};
      const { gateway, roomEmit, buildClient } = setup({
        endGame: vi.fn().mockResolvedValue(endedGame),
        finishQuestion: vi.fn(
          () => new Promise((resolve) => (resolveQuestion = resolve)),
        ),
      });
      const admin = buildClient('admin');

      const skipping = gateway.handleSkipQuestion(admin, { code: 'RM-101' });
      await gateway.handleEndGame(admin, { code: 'RM-101' });
      resolveQuestion({ code: 'RM-101', leaderboard: [] });
      await skipping;

      expect(roomEmit).toHaveBeenCalledWith('game:finished', endedGame);
      expect(roomEmit).not.toHaveBeenCalledWith(
        'game:scoreboard',
        expect.anything(),
      );
      gateway.onModuleDestroy();
    });
  });
});
