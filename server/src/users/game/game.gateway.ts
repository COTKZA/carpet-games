import { Logger, OnModuleDestroy } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { RoomActionDto } from './dto/room-action.dto.js';
import { SubmitAnswerDto } from './dto/submit-answer.dto.js';
import {
  GameService,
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
  implements OnGatewayConnection, OnGatewayDisconnect, OnModuleDestroy
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(GameGateway.name);
  private readonly questionTimers = new Map<string, NodeJS.Timeout>();
  private readonly roomPhases = new Map<string, RoomPhase>();
  private readonly lastEndedPayloads = new Map<string, QuestionEndedPayload>();
  private readonly lastScoreboards = new Map<string, ScoreboardPayload>();
  private readonly onlineUserSockets = new Map<number, Set<string>>();

  constructor(
    private readonly gameService: GameService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  onModuleDestroy() {
    for (const timer of this.questionTimers.values()) {
      clearTimeout(timer);
    }
    this.questionTimers.clear();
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
  }

  broadcastRoomsUpdated() {
    if (!this.server) return;
    this.server.to(ROOMS_LIST_CHANNEL).emit('rooms:updated', {
      timestamp: Date.now(),
    });
  }

  getOnlineUserIds(): number[] {
    return Array.from(this.onlineUserSockets.keys());
  }

  broadcastPresenceUpdated() {
    if (!this.server) return;
    const onlineUserIds = this.getOnlineUserIds();
    this.server.to(ADMIN_PRESENCE_CHANNEL).emit('presence:updated', {
      onlineUserIds,
      onlineCount: onlineUserIds.length,
      timestamp: Date.now(),
    });
  }

  private getErrorMessage(error: unknown, fallback: string) {
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return fallback;
  }

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = extractCookie(
        client.handshake.headers.cookie,
        'access_token',
      );
      if (!token) {
        client.emit('room:error', { message: 'กรุณาเข้าสู่ระบบก่อนเชื่อมต่อ' });
        client.disconnect(true);
        return;
      }

      const payload = await this.jwtService.verifyAsync<{
        sub: number;
        employee_id: string;
        role: string;
      }>(token);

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
        client.emit('room:error', { message: 'ไม่พบข้อมูลผู้ใช้งาน' });
        client.disconnect(true);
        return;
      }

      client.data.user = {
        id: user.id,
        employee_id: user.employee_id ?? '',
        name: user.name ?? 'ไม่ระบุชื่อ',
        department: user.departments?.name ?? 'ไม่ระบุแผนก',
        role: (user.role ?? 'user') as 'user' | 'admin',
      };

      const socketsForUser =
        this.onlineUserSockets.get(user.id) ?? new Set<string>();
      socketsForUser.add(client.id);
      this.onlineUserSockets.set(user.id, socketsForUser);
      this.broadcastPresenceUpdated();
    } catch {
      client.emit('room:error', {
        message: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่',
      });
      client.disconnect(true);
    }
  }

  async handleDisconnect(client: AuthenticatedSocket) {
    const user = client.data.user;
    const roomCode = client.data.roomCode;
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
        this.server
          .to(this.roomChannel(roomCode))
          .emit('lobby:updated', lobbyState);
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

      this.server.to(this.roomChannel(code)).emit('lobby:updated', lobbyState);
      this.broadcastRoomsUpdated();
      this.broadcastPresenceUpdated();

      if (lobbyState.room.status === 'finished') {
        this.roomPhases.set(code, 'finished');
        client.emit('game:finished', { code });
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
            client.emit('game:scoreboard', scoreboard);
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
        this.server
          .to(this.roomChannel(code))
          .emit('lobby:updated', lobbyState);
      }
      this.broadcastRoomsUpdated();
      this.broadcastPresenceUpdated();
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
      this.server.to(this.roomChannel(code)).emit('lobby:updated', lobbyState);
      this.broadcastRoomsUpdated();
      this.broadcastPresenceUpdated();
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

  private async finishCurrentQuestion(
    rawCode: string,
    expectedQuestionId?: number,
  ) {
    const code = this.gameService.normalizeCode(rawCode);
    if (this.roomPhases.get(code) !== 'question') {
      return;
    }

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

      this.lastEndedPayloads.set(code, ended);
      this.server
        .to(this.roomChannel(code))
        .emit('game:question_ended', ended);

      const scoreboard: ScoreboardPayload = {
        code: ended.code,
        roomTitle: ended.roomTitle,
        questionNumber: ended.questionNumber,
        totalQuestions: ended.totalQuestions,
        leaderboard: ended.leaderboard,
        hasNextQuestion: ended.hasNextQuestion,
      };
      this.lastScoreboards.set(code, scoreboard);
    } catch (error) {
      this.logger.error(
        `Error finishing question in ${code}: ${this.getErrorMessage(error, 'unknown')}`,
      );
    }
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
    this.server
      .to(this.roomChannel(code))
      .emit('game:scoreboard', scoreboard);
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
      this.server.to(this.roomChannel(code)).emit('game:answers_count', {
        questionId: Number(dto.questionId),
        answersCount: result.answersCount,
        totalPlayers: result.totalPlayers,
      });

      if (result.allAnswered) {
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
    await this.finishCurrentQuestion(code);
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

    try {
      const code = this.gameService.normalizeCode(dto.code);
      this.clearRoomTimers(code);
      this.lastEndedPayloads.delete(code);
      this.lastScoreboards.delete(code);

      const next = await this.gameService.advanceToNextQuestion(code);

      if (next.finished) {
        this.roomPhases.set(code, 'finished');
        this.server.to(this.roomChannel(code)).emit('game:finished', { code });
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
      client.emit('room:error', {
        message: this.getErrorMessage(error, 'ไม่สามารถไปยังคำถามข้อถัดไปได้'),
      });
    }
  }
}
