import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { VoteGateway } from '../../vote/vote.gateway.js';
import { VOTE_IMAGE_MULTER_OPTIONS } from '../../vote/vote-image.service.js';
import { VoteService } from '../../vote/vote.service.js';
import { UpdateCandidateDto } from './dto/update-candidate.dto.js';
import { UpdateVoteSettingsDto } from './dto/update-vote-settings.dto.js';

@Controller('admin/vote')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminVoteController {
  constructor(
    private readonly voteService: VoteService,
    private readonly voteGateway: VoteGateway,
  ) {}

  @Get('results')
  getResults() {
    return this.voteService.getAdminResults();
  }

  @Patch('settings')
  async updateSettings(
    @Body() dto: UpdateVoteSettingsDto,
    @Req() req: Request & { user: jwtUser },
  ) {
    const settings = await this.voteService.updateSettings(dto, req.user.id);
    this.voteGateway.broadcastPublicStateUpdated();
    this.voteGateway.broadcastResultsUpdated();
    return settings;
  }

  @Post('candidates')
  @UseInterceptors(FileInterceptor('image', VOTE_IMAGE_MULTER_OPTIONS))
  async createCandidate(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: Request & { user: jwtUser },
  ) {
    const candidate = await this.voteService.createCandidate(file, req.user.id);
    this.voteGateway.broadcastPublicStateUpdated();
    this.voteGateway.broadcastResultsUpdated();
    return candidate;
  }

  @Patch('candidates/:id')
  @UseInterceptors(FileInterceptor('image', VOTE_IMAGE_MULTER_OPTIONS))
  async updateCandidate(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCandidateDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    const candidate = await this.voteService.updateCandidate(id, dto, file);
    this.voteGateway.broadcastPublicStateUpdated();
    this.voteGateway.broadcastResultsUpdated();
    return candidate;
  }

  @Delete('candidates/:id')
  async deleteCandidate(@Param('id', ParseIntPipe) id: number) {
    const result = await this.voteService.deleteCandidate(id);
    this.voteGateway.broadcastPublicStateUpdated();
    this.voteGateway.broadcastResultsUpdated();
    return result;
  }

  @Post('reset')
  async resetVotes() {
    const result = await this.voteService.resetVotes();
    this.voteGateway.broadcastPublicStateUpdated();
    this.voteGateway.broadcastResultsUpdated();
    return result;
  }
}
