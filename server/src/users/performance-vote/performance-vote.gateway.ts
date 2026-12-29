import { Logger, OnModuleDestroy } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { PrismaService } from '../../prisma/prisma.service.js';
import { PerformanceVoteService } from './performance-vote.service.js';

const PUBLIC_CHANNEL = 'performance:public';
const ADMIN_CHANNEL = 'performance:admin';
const RESULTS_BROADCAST_INTERVAL_MS = 200;

function extractAccessToken(cookieHeader: string | undefined): string | null {
  const pair = cookieHeader
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('access_token='));
  return pair ? decodeURIComponent(pair.slice('access_token='.length)) : null;
}

/** ผู้โหวตเชื่อมต่อได้โดยไม่ต้อง login ส่วนผลคะแนนส่งให้ admin เท่านั้น */
@WebSocketGateway({
  namespace: '/performance-vote',
  cors: {
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      const allowed = process.env.FRONTEND_URL;
      callback(null, !origin || !allowed || origin === allowed);
    },
    credentials: true,
  },
})
export class PerformanceVoteGateway
  implements OnGatewayConnection, OnModuleDestroy
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(PerformanceVoteGateway.name);
  private resultsProvider: (() => Promise<unknown>) | null = null;
  private resultsTimer: NodeJS.Timeout | null = null;
  private isSendingResults = false;
  private hasPendingResults = false;

  constructor(
    private readonly performanceVoteService: PerformanceVoteService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  registerResultsProvider(provider: () => Promise<unknown>) {
    this.resultsProvider = provider;
  }

  onModuleDestroy() {
    if (this.resultsTimer) clearTimeout(this.resultsTimer);
    this.resultsTimer = null;
    this.hasPendingResults = false;
  }

  async handleConnection(client: Socket) {
    await client.join(PUBLIC_CHANNEL);
  }

  /** แจ้งผู้โหวตทุกคนเมื่อเปิดปิดโหวตหรือแก้ไขทีม */
  async broadcastPublicState() {
    try {
      const state = await this.performanceVoteService.getPublicState();
      this.server.to(PUBLIC_CHANNEL).emit('performance:state', state);
    } catch (error) {
      this.logger.warn(
        `Failed to broadcast performance state: ${String(error)}`,
      );
    }
  }

  /** ล้างคะแนนแล้ว ผู้โหวตต้องโหลดสถานะของตัวเองใหม่ */
  broadcastVotesReset() {
    this.server.to(PUBLIC_CHANNEL).emit('performance:votes_reset');
  }

  /** ส่งผลทีละรอบ โหวตที่เข้ามาระหว่างรอจะรวมไปกับรอบถัดไป */
  broadcastResults() {
    this.hasPendingResults = true;
    if (this.isSendingResults || this.resultsTimer) return;
    void this.sendPendingResults();
  }

  private async sendPendingResults() {
    if (!this.hasPendingResults || !this.resultsProvider) return;
    this.hasPendingResults = false;
    this.isSendingResults = true;
    try {
      const results = await this.resultsProvider();
      this.server.to(ADMIN_CHANNEL).emit('performance:results', results);
    } catch (error) {
      this.logger.warn(
        `Failed to broadcast performance results: ${String(error)}`,
      );
    }
    this.isSendingResults = false;
    this.resultsTimer = setTimeout(() => {
      this.resultsTimer = null;
      void this.sendPendingResults();
    }, RESULTS_BROADCAST_INTERVAL_MS);
  }

  @SubscribeMessage('performance:admin_subscribe')
  async handleAdminSubscribe(@ConnectedSocket() client: Socket) {
    if (!(await this.isAdmin(client)) || !this.resultsProvider) {
      return { subscribed: false };
    }
    await client.join(ADMIN_CHANNEL);
    client.emit('performance:results', await this.resultsProvider());
    return { subscribed: true };
  }

  @SubscribeMessage('performance:admin_unsubscribe')
  async handleAdminUnsubscribe(@ConnectedSocket() client: Socket) {
    await client.leave(ADMIN_CHANNEL);
    return { subscribed: false };
  }

  private async isAdmin(client: Socket): Promise<boolean> {
    try {
      const token = extractAccessToken(client.handshake.headers.cookie);
      if (!token) return false;
      const payload = await this.jwtService.verifyAsync<{ sub: number }>(token);
      const user = await this.prisma.users.findUnique({
        where: { id: payload.sub },
        select: { role: true },
      });
      return user?.role === 'admin';
    } catch {
      return false;
    }
  }
}
