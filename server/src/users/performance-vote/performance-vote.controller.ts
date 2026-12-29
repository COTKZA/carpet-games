import { randomUUID } from 'node:crypto';
import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { SubmitPerformanceVoteDto } from './dto/submit-performance-vote.dto.js';
import { PerformanceVoteGateway } from './performance-vote.gateway.js';
import { PerformanceVoteService } from './performance-vote.service.js';

const VOTER_COOKIE = 'performance_voter';
const VOTER_COOKIE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 30;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function readVoterToken(req: Request): string | null {
  const token: unknown = (req.cookies as Record<string, unknown> | undefined)?.[
    VOTER_COOKIE
  ];
  return typeof token === 'string' && UUID_PATTERN.test(token) ? token : null;
}

/** หน้าโหวตสาธารณะ ไม่ต้อง login ใช้คุกกี้ประจำเครื่องกันโหวตซ้ำ */
@Controller('performance-vote')
export class PerformanceVoteController {
  constructor(
    private readonly performanceVoteService: PerformanceVoteService,
    private readonly performanceVoteGateway: PerformanceVoteGateway,
  ) {}

  @Get()
  getVoterState(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    let voterToken = readVoterToken(req);
    if (!voterToken) {
      voterToken = randomUUID();
      res.cookie(VOTER_COOKIE, voterToken, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: VOTER_COOKIE_MAX_AGE_MS,
      });
    }
    return this.performanceVoteService.getVoterState(voterToken);
  }

  @Post()
  async submitVotes(
    @Body() dto: SubmitPerformanceVoteDto,
    @Req() req: Request,
  ) {
    const voterToken = readVoterToken(req);
    if (!voterToken) {
      throw new ForbiddenException(
        'เบราว์เซอร์นี้ปิดคุกกี้อยู่ กรุณาเปิดคุกกี้แล้วโหลดหน้านี้ใหม่',
      );
    }

    const myVote = await this.performanceVoteService.submitVotes(
      voterToken,
      dto.beautyTeamId,
      dto.creativeTeamId,
    );
    this.performanceVoteGateway.broadcastResults();
    return { myVote };
  }
}
