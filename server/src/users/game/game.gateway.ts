import { Logger, OnModuleDestroy } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { PLAYER_LIST_LIMIT } from '../shared/participants.js';
import { AnswerSpeechDto } from './dto/answer-speech.dto.js';
import { RoomActionDto } from './dto/room-action.dto.js';
import { SubmitAnswerDto } from './dto/submit-answer.dto.js';
import {
  GameService,
  type GameFinishedResultPayload,
  type LobbyPayload,
  type QuestionEndedPayload,
  type ScoreboardPayload,
} from './game.service.js';

interface AuthenticatedSocket extends Socket {
  data: {
    user?: jwtUser;
    roomCode?: string;
  };
}

type RoomPhase = 'lobby' | 'question' | 'reveal' | 'scoreboard' | 'finished';

const ROOMS_LIST_CHANNEL = 'rooms:list';
const ADMIN_PRESENCE_CHANNEL = 'admin:presence';
const USER_CACHE_TTL_MS = 60_000;
const LOBBY_BROADCAST_INTERVAL_MS = 1000;
const ANSWERS_COUNT_INTERVAL_MS = 250;
const GLOBAL_BROADCAST_INTERVAL_MS = 500;
const SCOREBOARD_COUNTDOWN_SEC = 5;
/** เวลาแสดงเฉลยก่อนไปหน้าคะแนน นับหลังพูดเฉลยจบ หรือนับทันทีถ้าไม่มีเสียงพูด */
const REVEAL_HOLD_SEC = 5;
/** กันเกมค้าง ถ้าเครื่องแอดมินเริ่มพูดแล้วไม่ได้แจ้งว่าพูดจบ */
const REVEAL_SPEECH_LIMIT_SEC = 30;

interface AnswersCountPayload {
  questionId: number;
  answersCount: number;
  totalPlayers: number;
}

/** กระดานคะแนนที่ส่งให้ทุกคนมีแค่อันดับต้น ๆ อันดับของแต่ละคนส่งแยกทาง game:my_rank */
function toPublicScoreboard(scoreboard: ScoreboardPayload): ScoreboardPayload {
  return {
    ...scoreboard,
    leaderboard: scoreboard.leaderboard.slice(0, PLAYER_LIST_LIMIT),
  };
}

/** เฉลยที่ส่งให้ทุกคน ตัดผลรายคนออก เพราะแต่ละคนดูอันดับของตัวเองได้ในหน้าคะแนน */
function toPublicQuestionEnded(
  ended: QuestionEndedPayload,
): QuestionEndedPayload {
  return { ...ended, correctPlayers: [], playerResults: [], leaderboard: [] };
}

function toMyRankPayload(scoreboard: ScoreboardPayload, userId?: number) {
  return {
    code: scoreboard.code,
    questionNumber: scoreboard.questionNumber,
    entry: scoreboard.leaderboard.find((e) => e.userId === userId) ?? null,
  };
}

function extractCookie(
  cookieHeader: string | undefined,
  name: string,
): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

@WebSocketGateway({
  namespace: '/game',
  cors: {
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      const allowed = process.env.FRONTEND_URL;
      if (!origin || !allowed || origin === allowed) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
  },
})
export class GameGateway
  implements
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnModuleDestroy
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(GameGateway.name);
  private readonly questionTimers = new Map<string, NodeJS.Timeout>();
  private readonly scoreboardTimers = new Map<string, NodeJS.Timeout>();
  /** ข้อที่กำลังแสดงเฉลย รอไปหน้าคะแนน */
  private readonly pendingReveals = new Map<string, QuestionEndedPayload>();
  private readonly advancingRooms = new Set<string>();
  private readonly lobbyTimers = new Map<string, NodeJS.Timeout>();
  private readonly pendingLobbyPayloads = new Map<string, LobbyPayload>();
  private readonly answersCountTimers = new Map<string, NodeJS.Timeout>();
  private readonly pendingAnswersCount = new Map<string, AnswersCountPayload>();
  private readonly roomPhases = new Map<string, RoomPhase>();
  private readonly lastEndedPayloads = new Map<string, QuestionEndedPayload>();
  private readonly lastScoreboards = new Map<string, ScoreboardPayload>();
  private readonly lastFinishedResults = new Map<
    string,
    { result: GameFinishedResultPayload; scoreboard?: ScoreboardPayload }
  >();
  private readonly onlineUserSockets = new Map<number, Set<string>>();
  private readonly userCache = new Map<
    number,
    { user: jwtUser; expiresAt: number }
  >();
  private roomsUpdatedTimer: NodeJS.Timeout | null = null;
  private roomsUpdatedDirty = false;
  private presenceUpdatedTimer: NodeJS.Timeout | null = null;
  private presenceUpdatedDirty = false;

  constructor(
    private readonly gameService: GameService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  afterInit(server: Server) {
    server.use((rawSocket, next) => {
      const socket = rawSocket as AuthenticatedSocket;
      void this.authenticateSocket(socket)
        .then((user) => {
          socket.data.user = user;
          next();
        })
        .catch((error: unknown) => {
          const message =
            error instanceof Error && error.message
              ? error.message
              : 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่';
          next(new Error(message));
        });
    });
  }

  onModuleDestroy() {
    for (const timer of this.questionTimers.values()) {
      clearTimeout(timer);
    }
    this.questionTimers.clear();

    for (const timer of this.scoreboardTimers.values()) {
      clearTimeout(timer);
    }
    this.scoreboardTimers.clear();
    this.pendingReveals.clear();
    this.advancingRooms.clear();

    for (const timer of this.lobbyTimers.values()) {
      clearTimeout(timer);
    }
    this.lobbyTimers.clear();
    this.pendingLobbyPayloads.clear();

    for (const timer of this.answersCountTimers.values()) {
      clearTimeout(timer);
    }
    this.answersCountTimers.clear();
    this.pendingAnswersCount.clear();

    if (this.roomsUpdatedTimer) {
      clearTimeout(this.roomsUpdatedTimer);
      this.roomsUpdatedTimer = null;
    }
    this.roomsUpdatedDirty = false;

    if (this.presenceUpdatedTimer) {
      clearTimeout(this.presenceUpdatedTimer);
      this.presenceUpdatedTimer = null;
    }
    this.presenceUpdatedDirty = false;

    this.userCache.clear();
  }

  private roomChannel(code: string) {
    return `room:${this.gameService.normalizeCode(code)}`;
  }

  private clearRoomTimers(code: string) {
    const normalized = this.gameService.normalizeCode(code);
    const qTimer = this.questionTimers.get(normalized);
    if (qTimer) {
      clearTimeout(qTimer);
      this.questionTimers.delete(normalized);
    }

    const sTimer = this.scoreboardTimers.get(normalized);
    if (sTimer) {
      clearTimeout(sTimer);
      this.scoreboardTimers.delete(normalized);
    }
    this.pendingReveals.delete(normalized);

    const lTimer = this.lobbyTimers.get(normalized);
    if (lTimer) {
      clearTimeout(lTimer);
      this.lobbyTimers.delete(normalized);
    }
    this.pendingLobbyPayloads.delete(normalized);

    const aTimer = this.answersCountTimers.get(normalized);
    if (aTimer) {
      clearTimeout(aTimer);
      this.answersCountTimers.delete(normalized);
    }
    this.pendingAnswersCount.delete(normalized);
  }

  private emitRoomsUpdatedNow() {
    if (!this.server) return;
    this.server.to(ROOMS_LIST_CHANNEL).emit('rooms:updated', {
      timestamp: Date.now(),
    });
  }

  broadcastRoomsUpdated() {
    if (!this.server) return;
    if (this.roomsUpdatedTimer) {
      this.roomsUpdatedDirty = true;
      return;
    }

    this.emitRoomsUpdatedNow();
    this.roomsUpdatedTimer = setTimeout(() => {
      this.roomsUpdatedTimer = null;
      if (this.roomsUpdatedDirty) {
        this.roomsUpdatedDirty = false;
        this.broadcastRoomsUpdated();
      }
    }, GLOBAL_BROADCAST_INTERVAL_MS);
  }

  getOnlineUserIds(): number[] {
    return Array.from(this.onlineUserSockets.keys());
  }

  private emitPresenceUpdatedNow() {
    if (!this.server) return;
    const onlineUserIds = this.getOnlineUserIds();
    this.server.to(ADMIN_PRESENCE_CHANNEL).emit('presence:updated', {
      onlineUserIds,
      onlineCount: onlineUserIds.length,
      timestamp: Date.now(),
    });
  }

  broadcastPresenceUpdated() {
    if (!this.server) return;
    if (this.presenceUpdatedTimer) {
      this.presenceUpdatedDirty = true;
      return;
    }

    this.emitPresenceUpdatedNow();
    this.presenceUpdatedTimer = setTimeout(() => {
      this.presenceUpdatedTimer = null;
      if (this.presenceUpdatedDirty) {
        this.presenceUpdatedDirty = false;
        this.broadcastPresenceUpdated();
      }
    }, GLOBAL_BROADCAST_INTERVAL_MS);
  }

  private scheduleLobbyBroadcast(rawCode: string, lobbyState: LobbyPayload) {
    const code = this.gameService.normalizeCode(rawCode);
    this.pendingLobbyPayloads.set(code, lobbyState);

    if (this.lobbyTimers.has(code)) {
      return;
    }

    const timer = setTimeout(() => {
      this.flushLobbyBroadcast(code);
    }, LOBBY_BROADCAST_INTERVAL_MS);
    this.lobbyTimers.set(code, timer);
  }

  private flushLobbyBroadcast(
    rawCode: string,
    immediatePayload?: LobbyPayload,
  ) {
    const code = this.gameService.normalizeCode(rawCode);
    const timer = this.lobbyTimers.get(code);
    if (timer) {
      clearTimeout(timer);
      this.lobbyTimers.delete(code);
    }

    const payload = immediatePayload ?? this.pendingLobbyPayloads.get(code);
    this.pendingLobbyPayloads.delete(code);

    if (payload && this.server) {
      this.server.to(this.roomChannel(code)).emit('lobby:updated', payload);
    }
  }

  /** ส่งข้อมูลห้องล่าสุดให้คนที่อยู่ในล็อบบี้ หลังแอดมินแก้ไขห้อง */
  async broadcastLobbyState(rawCode: string) {
    const code = this.gameService.normalizeCode(rawCode);
    try {
      this.flushLobbyBroadcast(
        code,
        await this.gameService.getLobbyState(code),
      );
    } catch (error) {
      this.logger.warn(
        `Failed to broadcast lobby ${code}: ${this.getErrorMessage(error, 'unknown')}`,
      );
    }
  }

  private async emitPersonalRanks(
    rawCode: string,
    scoreboard: ScoreboardPayload,
  ) {
    if (scoreboard.leaderboard.length === 0) return;

    try {
      const { code, questionNumber } = scoreboard;
      const entries = new Map(scoreboard.leaderboard.map((e) => [e.userId, e]));
      const sockets = await this.server
        .in(this.roomChannel(rawCode))
        .fetchSockets();
      for (const socket of sockets) {
        const userId = (socket.data as AuthenticatedSocket['data']).user?.id;
        if (userId === undefined) continue;
        socket.emit('game:my_rank', {
          code,
          questionNumber,
          entry: entries.get(userId) ?? null,
        });
      }
    } catch (error) {
      this.logger.warn(
        `Failed to send personal ranks in ${rawCode}: ${this.getErrorMessage(error, 'unknown')}`,
      );
    }
  }

  private scheduleAnswersCountBroadcast(
    rawCode: string,
    payload: AnswersCountPayload,
  ) {
    const code = this.gameService.normalizeCode(rawCode);
    this.pendingAnswersCount.set(code, payload);

    if (this.answersCountTimers.has(code)) {
      return;
    }

    const timer = setTimeout(() => {
      this.flushAnswersCountBroadcast(code);
    }, ANSWERS_COUNT_INTERVAL_MS);
    this.answersCountTimers.set(code, timer);
  }

  private flushAnswersCountBroadcast(rawCode: string) {
    const code = this.gameService.normalizeCode(rawCode);
    const timer = this.answersCountTimers.get(code);
    if (timer) {
      clearTimeout(timer);
      this.answersCountTimers.delete(code);
    }

    const payload = this.pendingAnswersCount.get(code);
    this.pendingAnswersCount.delete(code);

    if (payload && this.server) {
      this.server
        .to(this.roomChannel(code))
        .emit('game:answers_count', payload);
    }
  }

  private getErrorMessage(error: unknown, fallback: string) {
    // ข้อผิดพลาดของฐานข้อมูลมีรายละเอียดภายใน เก็บลง log ไม่ส่งให้ผู้เล่น
    if (error instanceof Error && error.name.startsWith('PrismaClient')) {
      this.logger.error(error.message);
      return fallback;
    }
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return fallback;
  }

  private async authenticateSocket(
    client: AuthenticatedSocket,
  ): Promise<jwtUser> {
    const token = extractCookie(
      client.handshake.headers.cookie,
      'access_token',
    );
    if (!token) {
      throw new Error('กรุณาเข้าสู่ระบบก่อนเชื่อมต่อ');
    }

    let payload: { sub: number; employee_id: string; role: string };
    try {
      payload = await this.jwtService.verifyAsync<{
        sub: number;
        employee_id: string;
        role: string;
      }>(token);
    } catch {
      throw new Error('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
    }

    const now = Date.now();
    const cached = this.userCache.get(payload.sub);
    if (cached && cached.expiresAt > now) {
      return cached.user;
    }

    const user = await this.prisma.users.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        employee_id: true,
        name: true,
        role: true,
        departments: { select: { name: true } },
      },
    });

    if (!user) {
      throw new Error('ไม่พบข้อมูลผู้ใช้งาน');
    }

    const resolvedUser: jwtUser = {
      id: user.id,
      employee_id: user.employee_id ?? '',
      name: user.name ?? 'ไม่ระบุชื่อ',
      department: user.departments?.name ?? 'ไม่ระบุแผนก',
      role: (user.role ?? 'user') as 'user' | 'admin',
    };

    if (this.userCache.size > 5000) {
      for (const [uid, entry] of this.userCache.entries()) {
        if (entry.expiresAt <= now) {
          this.userCache.delete(uid);
        }
      }
    }

    this.userCache.set(user.id, {
      user: resolvedUser,
      expiresAt: now + USER_CACHE_TTL_MS,
    });

    return resolvedUser;
  }

  handleConnection(client: AuthenticatedSocket) {
    const user = client.data?.user;
    if (!user) {
      client.emit('room:error', { message: 'กรุณาเข้าสู่ระบบก่อนเชื่อมต่อ' });
      client.disconnect(true);
      return;
    }

    const socketsForUser =
      this.onlineUserSockets.get(user.id) ?? new Set<string>();
    socketsForUser.add(client.id);
    this.onlineUserSockets.set(user.id, socketsForUser);
    this.broadcastPresenceUpdated();
  }

  async handleDisconnect(client: AuthenticatedSocket) {
    const user = client.data?.user;
    const roomCode = client.data?.roomCode;
    if (!user) return;

    const socketsForUser = this.onlineUserSockets.get(user.id);
    if (socketsForUser) {
      socketsForUser.delete(client.id);
      if (socketsForUser.size === 0) {
        this.onlineUserSockets.delete(user.id);
      }
      this.broadcastPresenceUpdated();
    }

    if (!roomCode) return;

    try {
      const sockets = await this.server
        .in(this.roomChannel(roomCode))
        .fetchSockets();
      const stillConnectedElsewhere = sockets.some(
        (s) =>
          s.id !== client.id &&
          (s.data as AuthenticatedSocket['data']).user?.id === user.id,
      );

      if (stillConnectedElsewhere) return;

      const lobbyState = await this.gameService.markDisconnected(
        roomCode,
        user.id,
      );
      if (lobbyState) {
        this.scheduleLobbyBroadcast(roomCode, lobbyState);
      }
    } catch (error) {
      this.logger.warn(
        `Failed to mark disconnect for user ${user.id}: ${this.getErrorMessage(error, 'unknown')}`,
      );
    }
  }

  @SubscribeMessage('rooms:subscribe')
  async handleSubscribeRooms(@ConnectedSocket() client: AuthenticatedSocket) {
    await client.join(ROOMS_LIST_CHANNEL);
    return { subscribed: true };
  }

  @SubscribeMessage('rooms:unsubscribe')
  async handleUnsubscribeRooms(@ConnectedSocket() client: AuthenticatedSocket) {
    await client.leave(ROOMS_LIST_CHANNEL);
    return { subscribed: false };
  }

  @SubscribeMessage('admin:presence_subscribe')
  async handleSubscribeAdminPresence(
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    const user = client.data.user;
    if (!user || user.role !== 'admin') {
      return { subscribed: false };
    }
    await client.join(ADMIN_PRESENCE_CHANNEL);
    return {
      subscribed: true,
      onlineUserIds: this.getOnlineUserIds(),
    };
  }

  @SubscribeMessage('admin:presence_unsubscribe')
  async handleUnsubscribeAdminPresence(
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    await client.leave(ADMIN_PRESENCE_CHANNEL);
    return { subscribed: false };
  }

  @SubscribeMessage('room:join')
  async handleJoinRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: RoomActionDto,
  ) {
    const user = client.data.user;
    if (!user) {
      client.emit('room:error', { message: 'กรุณาเข้าสู่ระบบใหม่' });
      return;
    }

    if (!dto?.code) {
      client.emit('room:error', { message: 'ไม่พบรหัสห้องเล่นเกม' });
      return;
    }

    try {
      const code = this.gameService.normalizeCode(dto.code);
      const lobbyState = await this.gameService.joinRoom(code, user);

      if (client.data.roomCode && client.data.roomCode !== code) {
        await client.leave(this.roomChannel(client.data.roomCode));
      }

      await client.join(this.roomChannel(code));
      client.data.roomCode = code;

      // ส่งสถานะห้องให้ผู้เล่นที่เพิ่งเข้ามาทันที และรวบ broadcast ให้คนอื่นในห้องเป็นรอบ
      client.emit('lobby:updated', lobbyState);
      this.scheduleLobbyBroadcast(code, lobbyState);
      this.broadcastRoomsUpdated();

      if (lobbyState.room.status === 'finished') {
        this.roomPhases.set(code, 'finished');
        const finished = this.lastFinishedResults.get(code);
        if (finished?.scoreboard) {
          client.emit(
            'game:my_rank',
            toMyRankPayload(finished.scoreboard, user.id),
          );
        }
        client.emit('game:finished', {
          code,
          ...finished,
          ...(finished?.scoreboard && {
            scoreboard: toPublicScoreboard(finished.scoreboard),
          }),
        });
        return;
      }

      if (lobbyState.room.status === 'playing') {
        const phase = this.roomPhases.get(code) ?? 'question';
        if (phase === 'reveal') {
          const liveState = await this.gameService.getCurrentQuestionState(
            code,
            user.id,
          );
          if (liveState) {
            client.emit('game:question', liveState.questionPayload);
            if (liveState.myAnswer) {
              client.emit('game:answer_ack', liveState.myAnswer);
            }
          }
          const ended = this.lastEndedPayloads.get(code);
          if (ended) {
            client.emit('game:question_ended', ended);
            return;
          }
        }
        if (phase === 'scoreboard') {
          const scoreboard = this.lastScoreboards.get(code);
          if (scoreboard) {
            client.emit('game:my_rank', toMyRankPayload(scoreboard, user.id));
            client.emit('game:scoreboard', {
              ...toPublicScoreboard(scoreboard),
              serverNow: new Date().toISOString(),
            });
            return;
          }
        }

        const liveState = await this.gameService.getCurrentQuestionState(
          code,
          user.id,
        );
        if (liveState) {
          client.emit('game:question', liveState.questionPayload);
          if (liveState.myAnswer) {
            client.emit('game:answer_ack', liveState.myAnswer);
          }
        }
      }
    } catch (error) {
      client.emit('room:error', {
        message: this.getErrorMessage(error, 'ไม่สามารถเข้าร่วมห้องได้'),
      });
    }
  }

  @SubscribeMessage('room:leave')
  async handleLeaveRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: RoomActionDto,
  ) {
    const user = client.data.user;
    if (!user || !dto?.code) return;

    try {
      const code = this.gameService.normalizeCode(dto.code);
      await client.leave(this.roomChannel(code));
      if (client.data.roomCode === code) {
        client.data.roomCode = undefined;
      }

      const lobbyState = await this.gameService.leaveRoom(code, user.id);
      if (lobbyState) {
        this.scheduleLobbyBroadcast(code, lobbyState);
      }
      this.broadcastRoomsUpdated();
    } catch (error) {
      client.emit('room:error', {
        message: this.getErrorMessage(error, 'ไม่สามารถออกจากห้องได้'),
      });
    }
  }

  @SubscribeMessage('room:toggle_lock')
  async handleToggleLock(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: RoomActionDto,
  ) {
    const user = client.data.user;
    if (!user || user.role !== 'admin') {
      client.emit('room:error', {
        message: 'เฉพาะผู้ดูแลระบบเท่านั้นที่ล็อกห้องได้',
      });
      return;
    }

    try {
      const code = this.gameService.normalizeCode(dto.code);
      const lobbyState = await this.gameService.toggleLock(code);
      this.flushLobbyBroadcast(code, lobbyState);
      this.broadcastRoomsUpdated();
    } catch (error) {
      client.emit('room:error', {
        message: this.getErrorMessage(error, 'ไม่สามารถเปลี่ยนสถานะล็อกห้องได้'),
      });
    }
  }

  private scheduleQuestionTimer(
    code: string,
    questionId: number,
    timeLimitSec: number,
  ) {
    const normalized = this.gameService.normalizeCode(code);
    this.clearRoomTimers(normalized);

    const timer = setTimeout(() => {
      void this.finishCurrentQuestion(normalized, questionId);
    }, timeLimitSec * 1000);

    this.questionTimers.set(normalized, timer);
  }

  private scheduleScoreboardTimer(
    code: string,
    expectedQuestionNumber: number,
  ) {
    const normalized = this.gameService.normalizeCode(code);
    const existing = this.scoreboardTimers.get(normalized);
    if (existing) {
      clearTimeout(existing);
    }

    const timer = setTimeout(() => {
      this.scoreboardTimers.delete(normalized);
      void this.advanceRoomToNextQuestion(normalized, {
        expectedQuestionNumber,
        requireScoreboardPhase: true,
      });
    }, SCOREBOARD_COUNTDOWN_SEC * 1000);

    this.scoreboardTimers.set(normalized, timer);
  }

  private async advanceRoomToNextQuestion(
    rawCode: string,
    options?: {
      expectedQuestionNumber?: number;
      requireScoreboardPhase?: boolean;
      errorClient?: AuthenticatedSocket;
    },
  ) {
    const code = this.gameService.normalizeCode(rawCode);

    if (this.advancingRooms.has(code)) {
      return;
    }

    if (options?.requireScoreboardPhase) {
      if (this.roomPhases.get(code) !== 'scoreboard') {
        return;
      }
      const currentScoreboard = this.lastScoreboards.get(code);
      if (
        options.expectedQuestionNumber !== undefined &&
        currentScoreboard?.questionNumber !== options.expectedQuestionNumber
      ) {
        return;
      }
    } else if (this.roomPhases.get(code) === 'finished') {
      return;
    }

    this.advancingRooms.add(code);
    try {
      this.clearRoomTimers(code);
      this.lastEndedPayloads.delete(code);
      this.lastScoreboards.delete(code);
      this.lastFinishedResults.delete(code);

      const next = await this.gameService.advanceToNextQuestion(code);

      if (next.finished) {
        this.roomPhases.set(code, 'finished');
        this.lastFinishedResults.set(code, { result: next.result });
        this.server.to(this.roomChannel(code)).emit('game:finished', {
          code: next.code,
          result: next.result,
        });
        this.broadcastRoomsUpdated();
        return;
      }

      this.roomPhases.set(code, 'question');
      this.server
        .to(this.roomChannel(code))
        .emit('game:question', next.questionPayload);

      this.scheduleQuestionTimer(
        code,
        next.questionPayload.question.id,
        next.questionPayload.question.timeLimitSec,
      );
    } catch (error) {
      if (options?.errorClient) {
        options.errorClient.emit('room:error', {
          message: this.getErrorMessage(error, 'ไม่สามารถไปยังคำถามข้อถัดไปได้'),
        });
      } else {
        this.logger.error(
          `Error advancing to next question in ${code}: ${this.getErrorMessage(error, 'unknown')}`,
        );
      }
    } finally {
      this.advancingRooms.delete(code);
    }
  }

  private async finishCurrentQuestion(
    rawCode: string,
    expectedQuestionId?: number,
  ) {
    const code = this.gameService.normalizeCode(rawCode);
    if (this.roomPhases.get(code) !== 'question') {
      return;
    }

    this.flushAnswersCountBroadcast(code);
    this.clearRoomTimers(code);
    this.roomPhases.set(code, 'reveal');

    try {
      const ended = await this.gameService.finishQuestion(
        code,
        expectedQuestionId,
      );
      if (!ended) {
        return;
      }

      // แอดมินอาจกดจบเกมระหว่างที่กำลังสรุปคะแนนข้อนี้อยู่
      if (this.roomPhases.get(code) !== 'reveal') {
        return;
      }

      const publicEnded = toPublicQuestionEnded(ended);
      this.lastEndedPayloads.set(code, publicEnded);
      this.pendingReveals.set(code, ended);
      this.server
        .to(this.roomChannel(code))
        .emit('game:question_ended', publicEnded);

      this.scheduleRevealEnd(code, REVEAL_HOLD_SEC);
    } catch (error) {
      this.logger.error(
        `Error finishing question in ${code}: ${this.getErrorMessage(error, 'unknown')}`,
      );
    }
  }

  private scheduleRevealEnd(code: string, seconds: number) {
    const existing = this.scoreboardTimers.get(code);
    if (existing) {
      clearTimeout(existing);
    }

    this.scoreboardTimers.set(
      code,
      setTimeout(() => {
        void this.showScoreboardAfterReveal(code);
      }, seconds * 1000),
    );
  }

  private async showScoreboardAfterReveal(code: string) {
    const ended = this.pendingReveals.get(code);
    if (!ended || this.roomPhases.get(code) !== 'reveal') {
      return;
    }

    this.clearRoomTimers(code);
    this.roomPhases.set(code, 'scoreboard');

    const nowMs = Date.now();
    const scoreboard: ScoreboardPayload = {
      code: ended.code,
      roomTitle: ended.roomTitle,
      questionNumber: ended.questionNumber,
      totalQuestions: ended.totalQuestions,
      totalPlayers: ended.totalPlayers,
      leaderboard: ended.leaderboard,
      hasNextQuestion: ended.hasNextQuestion,
      countdownSec: SCOREBOARD_COUNTDOWN_SEC,
      serverNow: new Date(nowMs).toISOString(),
      autoAdvanceAt: new Date(
        nowMs + SCOREBOARD_COUNTDOWN_SEC * 1000,
      ).toISOString(),
    };
    this.lastScoreboards.set(code, scoreboard);

    this.server
      .to(this.roomChannel(code))
      .emit('game:scoreboard', toPublicScoreboard(scoreboard));

    this.scheduleScoreboardTimer(code, ended.questionNumber);
    await this.emitPersonalRanks(code, scoreboard);
  }

  @SubscribeMessage('game:show_scoreboard')
  handleShowScoreboard(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: RoomActionDto,
  ) {
    const user = client.data.user;
    if (!user || user.role !== 'admin') {
      client.emit('room:error', {
        message: 'เฉพาะผู้ดูแลระบบเท่านั้นที่เปลี่ยนไปหน้ากระดานคะแนนได้',
      });
      return;
    }

    const code = this.gameService.normalizeCode(dto.code);
    const scoreboard = this.lastScoreboards.get(code);
    if (!scoreboard) {
      client.emit('room:error', {
        message: 'ยังไม่มีข้อมูลกระดานคะแนนสำหรับข้อนี้',
      });
      return;
    }

    this.roomPhases.set(code, 'scoreboard');
    this.server.to(this.roomChannel(code)).emit('game:scoreboard', {
      ...toPublicScoreboard(scoreboard),
      serverNow: new Date().toISOString(),
    });
    void this.emitPersonalRanks(code, scoreboard);
  }

  @SubscribeMessage('game:start')
  async handleStartGame(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: RoomActionDto,
  ) {
    const user = client.data.user;
    if (!user || user.role !== 'admin') {
      client.emit('room:error', {
        message: 'เฉพาะผู้ดูแลระบบเท่านั้นที่เริ่มเกมได้',
      });
      return;
    }

    try {
      const code = this.gameService.normalizeCode(dto.code);
      this.clearRoomTimers(code);
      this.lastEndedPayloads.delete(code);
      this.lastScoreboards.delete(code);
      this.lastFinishedResults.delete(code);

      const questionPayload = await this.gameService.startGame(code);
      this.roomPhases.set(code, 'question');

      this.server
        .to(this.roomChannel(code))
        .emit('game:question', questionPayload);
      this.broadcastRoomsUpdated();

      this.scheduleQuestionTimer(
        code,
        questionPayload.question.id,
        questionPayload.question.timeLimitSec,
      );
    } catch (error) {
      client.emit('room:error', {
        message: this.getErrorMessage(error, 'ไม่สามารถเริ่มเกมได้'),
      });
    }
  }

  @SubscribeMessage('game:submit_answer')
  async handleSubmitAnswer(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: SubmitAnswerDto,
  ) {
    const user = client.data.user;
    if (!user) {
      client.emit('room:error', { message: 'กรุณาเข้าสู่ระบบใหม่' });
      return;
    }

    const code = this.gameService.normalizeCode(dto.code);
    if (this.roomPhases.get(code) !== 'question') {
      client.emit('room:error', { message: 'หมดเวลาสำหรับคำถามข้อนี้แล้ว' });
      return;
    }

    try {
      const result = await this.gameService.submitAnswer({
        code,
        userId: user.id,
        questionId: Number(dto.questionId),
        choiceId: Number(dto.choiceId),
      });

      client.emit('game:answer_ack', result.ack);
      this.scheduleAnswersCountBroadcast(code, {
        questionId: Number(dto.questionId),
        answersCount: result.answersCount,
        totalPlayers: result.totalPlayers,
      });

      if (result.allAnswered) {
        this.flushAnswersCountBroadcast(code);
        await this.finishCurrentQuestion(code, Number(dto.questionId));
      }
    } catch (error) {
      client.emit('room:error', {
        message: this.getErrorMessage(error, 'ไม่สามารถส่งคำตอบได้'),
      });
    }
  }

  @SubscribeMessage('game:skip_question')
  async handleSkipQuestion(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: RoomActionDto,
  ) {
    const user = client.data.user;
    if (!user || user.role !== 'admin') {
      client.emit('room:error', {
        message: 'เฉพาะผู้ดูแลระบบเท่านั้นที่ข้ามคำถามได้',
      });
      return;
    }

    const code = this.gameService.normalizeCode(dto.code);
    // กดข้ามระหว่างแสดงเฉลย: ไปหน้าคะแนนทันที
    if (this.pendingReveals.has(code)) {
      await this.showScoreboardAfterReveal(code);
      return;
    }
    await this.finishCurrentQuestion(code);
  }

  /** เครื่องแอดมินแจ้งว่าเริ่มพูดหรือพูดเฉลยจบแล้ว เพื่อเริ่มนับเวลาหลังพูดจบ */
  @SubscribeMessage('game:answer_speech')
  handleAnswerSpeech(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: AnswerSpeechDto,
  ) {
    if (client.data.user?.role !== 'admin' || !dto?.code) {
      return;
    }

    const code = this.gameService.normalizeCode(dto.code);
    if (this.pendingReveals.get(code)?.questionId !== Number(dto.questionId)) {
      return;
    }

    if (dto.status === 'started') {
      this.scheduleRevealEnd(code, REVEAL_SPEECH_LIMIT_SEC);
    } else if (dto.status === 'ended') {
      this.scheduleRevealEnd(code, REVEAL_HOLD_SEC);
    }
  }

  @SubscribeMessage('game:next_question')
  async handleNextQuestion(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: RoomActionDto,
  ) {
    const user = client.data.user;
    if (!user || user.role !== 'admin') {
      client.emit('room:error', {
        message: 'เฉพาะผู้ดูแลระบบเท่านั้นที่ไปข้อถัดไปได้',
      });
      return;
    }

    await this.advanceRoomToNextQuestion(dto.code, { errorClient: client });
  }

  @SubscribeMessage('game:end')
  async handleEndGame(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: RoomActionDto,
  ) {
    const user = client.data.user;
    if (!user || user.role !== 'admin') {
      client.emit('room:error', {
        message: 'เฉพาะผู้ดูแลระบบเท่านั้นที่จบเกมได้',
      });
      return;
    }

    const code = this.gameService.normalizeCode(dto.code);
    if (this.advancingRooms.has(code)) {
      client.emit('room:error', {
        message: 'ระบบกำลังเปลี่ยนข้อคำถาม กรุณากดจบเกมอีกครั้ง',
      });
      return;
    }

    // กันไม่ให้ตัวจับเวลาเปลี่ยนข้อระหว่างจบเกม และล้างตัวจับเวลาเมื่อจบสำเร็จเท่านั้น
    this.advancingRooms.add(code);
    try {
      const { result, scoreboard } = await this.gameService.endGame(code);

      this.clearRoomTimers(code);
      this.lastEndedPayloads.delete(code);
      this.lastScoreboards.delete(code);
      this.roomPhases.set(code, 'finished');
      this.lastFinishedResults.set(code, { result, scoreboard });

      // ส่งอันดับส่วนตัวก่อน หน้าสรุปผลจะได้มีผลของตัวเองพร้อมแสดงทันที
      await this.emitPersonalRanks(code, scoreboard);
      this.server.to(this.roomChannel(code)).emit('game:finished', {
        code,
        result,
        scoreboard: toPublicScoreboard(scoreboard),
      });
      this.broadcastRoomsUpdated();
    } catch (error) {
      client.emit('room:error', {
        message: this.getErrorMessage(error, 'ไม่สามารถจบเกมได้'),
      });
    } finally {
      this.advancingRooms.delete(code);
    }
  }
}
