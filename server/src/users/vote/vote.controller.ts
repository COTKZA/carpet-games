import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { VoteGateway } from '../../vote/vote.gateway.js';
import { VoteService } from '../../vote/vote.service.js';
import { CastVoteDto } from './dto/cast-vote.dto.js';

@Controller('vote')
@UseGuards(JwtAuthGuard)
export class UsersVoteController {
  constructor(
    private readonly voteService: VoteService,
    private readonly voteGateway: VoteGateway,
  ) {}

  @Get()
  getVoteState(@Req() req: Request & { user: jwtUser }) {
    return this.voteService.getPublicVoteState(req.user.id);
  }

  @Post('cast')
  async castVote(
    @Body() dto: CastVoteDto,
    @Req() req: Request & { user: jwtUser },
  ) {
    const myVote = await this.voteService.castVote(req.user.id, dto.candidateId);
    this.voteGateway.broadcastResultsUpdated();
    return { myVote };
  }
}
