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
import { UsersVoteService, type MyVotePayload } from './vote.service.js';

interface AuthenticatedVoteSocket extends Socket {
  data: {
    user?: jwtUser;
  };
}

interface CastVoteMessage {
  candidateId?: number;
}

export interface CastVoteAck {
  ok: boolean;
  myVote?: MyVotePayload;
  message?: string;
}

const VOTE_PUBLIC_CHANNEL = 'vote:public';
const VOTE_ADMIN_CHANNEL = 'vote:admin';
const USER_CACHE_TTL_MS = 60_000;
const ADMIN_BROADCAST_INTERVAL_MS = 200;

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
  namespace: '/vote',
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
export class VoteGateway
  implements
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnModuleDestroy
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(VoteGateway.name);
  private readonly userCache = new Map<
    number,
    { user: jwtUser; expiresAt: number }
  >();
  private adminBroadcastTimer: NodeJS.Timeout | null = null;
  private adminBroadcastDirty = false;
  private adminResultsProvider: (() => Promise<unknown>) | null = null;

  constructor(
    private readonly usersVoteService: UsersVoteService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  registerAdminResultsProvider(provider: () => Promise<unknown>) {
    this.adminResultsProvider = provider;
  }

  afterInit(server: Server) {
    server.use((rawSocket, next) => {
      const socket = rawSocket as AuthenticatedVoteSocket;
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
    if (this.adminBroadcastTimer) {
      clearTimeout(this.adminBroadcastTimer);
      this.adminBroadcastTimer = null;
    }
    this.adminBroadcastDirty = false;
    this.userCache.clear();
  }

  handleConnection(client: AuthenticatedVoteSocket) {
    if (!client.data?.user) {
      client.emit('vote:error', { message: 'กรุณาเข้าสู่ระบบก่อนเชื่อมต่อ' });
      client.disconnect(true);
    }
  }

  handleDisconnect(_client: AuthenticatedVoteSocket) {
    // Rooms are cleaned up automatically by Socket.IO
  }

  private async authenticateSocket(
    client: AuthenticatedVoteSocket,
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

  private getErrorMessage(error: unknown, fallback: string): string {
    // ข้อผิดพลาดของฐานข้อมูลมีรายละเอียดภายใน เก็บลง log ไม่ส่งให้ผู้โหวต
    if (error instanceof Error && error.name.startsWith('PrismaClient')) {
      this.logger.error(error.message);
      return fallback;
    }
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return fallback;
  }

  broadcastPublicStateUpdated() {
    if (!this.server) return;
    this.server.to(VOTE_PUBLIC_CHANNEL).emit('vote:state_updated', {
      timestamp: Date.now(),
    });
  }

  private async emitAdminResultsNow() {
    if (!this.server || !this.adminResultsProvider) return;
    try {
      const results = await this.adminResultsProvider();
      this.server.to(VOTE_ADMIN_CHANNEL).emit('vote:results_updated', results);
    } catch (error) {
      this.logger.warn(
        `Failed to broadcast vote results: ${this.getErrorMessage(error, 'unknown')}`,
      );
    }
  }

  broadcastResultsUpdated() {
    if (!this.server) return;
    if (this.adminBroadcastTimer) {
      this.adminBroadcastDirty = true;
      return;
    }

    void this.emitAdminResultsNow();
    this.adminBroadcastTimer = setTimeout(() => {
      this.adminBroadcastTimer = null;
      if (this.adminBroadcastDirty) {
        this.adminBroadcastDirty = false;
        this.broadcastResultsUpdated();
      }
    }, ADMIN_BROADCAST_INTERVAL_MS);
  }

  @SubscribeMessage('vote:subscribe')
  async handleSubscribePublic(
    @ConnectedSocket() client: AuthenticatedVoteSocket,
  ) {
    await client.join(VOTE_PUBLIC_CHANNEL);
    return { subscribed: true };
  }

  @SubscribeMessage('vote:unsubscribe')
  async handleUnsubscribePublic(
    @ConnectedSocket() client: AuthenticatedVoteSocket,
  ) {
    await client.leave(VOTE_PUBLIC_CHANNEL);
    return { subscribed: false };
  }

  @SubscribeMessage('vote:admin_subscribe')
  async handleSubscribeAdmin(
    @ConnectedSocket() client: AuthenticatedVoteSocket,
  ) {
    const user = client.data.user;
    if (!user || user.role !== 'admin') {
      return { subscribed: false };
    }

    await client.join(VOTE_ADMIN_CHANNEL);
    if (this.adminResultsProvider) {
      const results = await this.adminResultsProvider();
      client.emit('vote:results_updated', results);
    }
    return { subscribed: true };
  }

  @SubscribeMessage('vote:admin_unsubscribe')
  async handleUnsubscribeAdmin(
    @ConnectedSocket() client: AuthenticatedVoteSocket,
  ) {
    await client.leave(VOTE_ADMIN_CHANNEL);
    return { subscribed: false };
  }

  @SubscribeMessage('vote:cast')
  async handleCastVote(
    @ConnectedSocket() client: AuthenticatedVoteSocket,
    @MessageBody() payload: CastVoteMessage,
  ): Promise<CastVoteAck> {
    const user = client.data.user;
    if (!user) {
      return { ok: false, message: 'กรุณาเข้าสู่ระบบใหม่' };
    }

    const candidateId = Number(payload?.candidateId);
    try {
      const myVote = await this.usersVoteService.castVote(user.id, candidateId);
      this.broadcastResultsUpdated();
      return { ok: true, myVote };
    } catch (error) {
      const message = this.getErrorMessage(
        error,
        'ไม่สามารถบันทึกคะแนนโหวตได้',
      );
      return { ok: false, message };
    }
  }
}
