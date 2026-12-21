import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { CastVoteDto } from './dto/cast-vote.dto.js';
import { VoteGateway } from './vote.gateway.js';
import { UsersVoteService } from './vote.service.js';

@Controller('vote')
@UseGuards(JwtAuthGuard)
export class UsersVoteController {
  constructor(
    private readonly usersVoteService: UsersVoteService,
    private readonly voteGateway: VoteGateway,
  ) {}

  @Get()
  getVoteState(@Req() req: Request & { user: jwtUser }) {
    return this.usersVoteService.getPublicVoteState(req.user.id);
  }

  @Post('cast')
  async castVote(
    @Body() dto: CastVoteDto,
    @Req() req: Request & { user: jwtUser },
  ) {
    const myVote = await this.usersVoteService.castVote(
      req.user.id,
      dto.candidateId,
    );
    this.voteGateway.broadcastResultsUpdated();
    return { myVote };
  }
}
