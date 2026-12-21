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

interface AuthenticatedSeatingSocket extends Socket {
  data: {
    user?: jwtUser;
  };
}

const SEATING_ADMIN_CHANNEL = 'seating:admin';
const USER_CACHE_TTL_MS = 60_000;
const ADMIN_BROADCAST_INTERVAL_MS = 200;

function tableChannel(code: string): string {
  return `seating:table:${code.trim().toUpperCase()}`;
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
  namespace: '/seating',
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
export class SeatingGateway
  implements
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnModuleDestroy
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(SeatingGateway.name);
  private readonly userCache = new Map<
    number,
    { user: jwtUser; expiresAt: number }
  >();
  private adminBroadcastTimer: NodeJS.Timeout | null = null;
  private adminBroadcastDirty = false;
  private adminOverviewProvider: (() => Promise<unknown>) | null = null;

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  registerAdminOverviewProvider(provider: () => Promise<unknown>) {
    this.adminOverviewProvider = provider;
  }

  afterInit(server: Server) {
    server.use((rawSocket, next) => {
      const socket = rawSocket as AuthenticatedSeatingSocket;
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

  handleConnection(client: AuthenticatedSeatingSocket) {
    if (!client.data?.user) {
      client.emit('seating:error', { message: 'กรุณาเข้าสู่ระบบก่อนเชื่อมต่อ' });
      client.disconnect(true);
    }
  }

  handleDisconnect(_client: AuthenticatedSeatingSocket) {
    // Rooms are cleaned up automatically by Socket.IO
  }

  private async authenticateSocket(
    client: AuthenticatedSeatingSocket,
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
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return fallback;
  }

  private async emitAdminOverviewNow() {
    if (!this.server || !this.adminOverviewProvider) return;
    try {
      const overview = await this.adminOverviewProvider();
      this.server
        .to(SEATING_ADMIN_CHANNEL)
        .emit('seating:overview_updated', overview);
    } catch (error) {
      this.logger.warn(
        `Failed to broadcast seating overview: ${this.getErrorMessage(error, 'unknown')}`,
      );
    }
  }

  broadcastAdminOverviewUpdated() {
    if (!this.server) return;
    if (this.adminBroadcastTimer) {
      this.adminBroadcastDirty = true;
      return;
    }

    void this.emitAdminOverviewNow();
    this.adminBroadcastTimer = setTimeout(() => {
      this.adminBroadcastTimer = null;
      if (this.adminBroadcastDirty) {
        this.adminBroadcastDirty = false;
        this.broadcastAdminOverviewUpdated();
      }
    }, ADMIN_BROADCAST_INTERVAL_MS);
  }

  broadcastTableUpdated(tableCode: string) {
    if (!this.server || !tableCode.trim()) return;
    const normalized = tableCode.trim().toUpperCase();
    this.server.to(tableChannel(normalized)).emit('seating:table_updated', {
      tableCode: normalized,
      timestamp: Date.now(),
    });
  }

  broadcastAllTablesUpdated() {
    if (!this.server) return;
    this.server.emit('seating:all_updated', {
      timestamp: Date.now(),
    });
  }

  @SubscribeMessage('seating:admin_subscribe')
  async handleSubscribeAdmin(
    @ConnectedSocket() client: AuthenticatedSeatingSocket,
  ) {
    const user = client.data.user;
    if (!user || user.role !== 'admin') {
      return { subscribed: false };
    }

    await client.join(SEATING_ADMIN_CHANNEL);
    if (this.adminOverviewProvider) {
      const overview = await this.adminOverviewProvider();
      client.emit('seating:overview_updated', overview);
    }
    return { subscribed: true };
  }

  @SubscribeMessage('seating:admin_unsubscribe')
  async handleUnsubscribeAdmin(
    @ConnectedSocket() client: AuthenticatedSeatingSocket,
  ) {
    await client.leave(SEATING_ADMIN_CHANNEL);
    return { subscribed: false };
  }

  @SubscribeMessage('seating:table_subscribe')
  async handleSubscribeTable(
    @ConnectedSocket() client: AuthenticatedSeatingSocket,
    @MessageBody() payload: { tableCode?: string },
  ) {
    const code = payload?.tableCode?.trim().toUpperCase();
    if (!code) return { subscribed: false };
    await client.join(tableChannel(code));
    return { subscribed: true, tableCode: code };
  }

  @SubscribeMessage('seating:table_unsubscribe')
  async handleUnsubscribeTable(
    @ConnectedSocket() client: AuthenticatedSeatingSocket,
    @MessageBody() payload: { tableCode?: string },
  ) {
    const code = payload?.tableCode?.trim().toUpperCase();
    if (!code) return { subscribed: false };
    await client.leave(tableChannel(code));
    return { subscribed: false };
  }
}
